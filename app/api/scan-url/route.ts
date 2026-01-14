import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { runWebComplianceScan } from '@/lib/workers/scan-worker';
import { generateScanId } from '@/lib/utils/scan-id';
import { ScanUrlSchema } from '@/lib/validations'; // Import validation

export async function POST(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const validation = ScanUrlSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({ error: validation.error.issues[0].message }, { status: 400 });
        }

        const { url, projectId } = validation.data;

        // Ensure user exists in database (create if first time)
        const user = await currentUser();
        if (user?.primaryEmailAddress?.emailAddress) {
            await prisma.user.upsert({
                where: { id: userId },
                update: {},
                create: {
                    id: userId,
                    email: user.primaryEmailAddress.emailAddress,
                },
            });
        }

        // Check Plan Limits
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser) {
            const { getPlanLimits } = await import('@/lib/plans'); // Dynamic import to avoid cycles if any, though standard import is fine
            const limits = getPlanLimits(dbUser.plan, dbUser.email);

            if (dbUser.scanCount >= limits.maxScans) {
                return NextResponse.json(
                    { error: 'Scan limit reached for your plan.', code: 'LIMIT_REACHED' },
                    { status: 403 }
                );
            }
        }

        // Fetch project name for ID generation
        let projectName = 'unknown';
        if (projectId) {
            const project = await prisma.project.findUnique({
                where: { id: projectId },
                select: { name: true }
            });
            if (project) projectName = project.name;
        }

        const customId = generateScanId(userId, projectName);

        // Create ScanResult record
        const scan = await prisma.scanResult.create({
            data: {
                userId,
                targetUrl: url,
                projectId: projectId || undefined,
                standards: validation.data.standards || undefined,
                scanType: 'URL',
                status: 'Queued',
                customId,
            },
        });

        // Increment scan usage
        await prisma.user.update({
            where: { id: userId },
            data: { scanCount: { increment: 1 } }
        });

        // Trigger worker asynchronously (fire and forget)
        runWebComplianceScan(scan.id);

        return NextResponse.json({ scanId: scan.id }, { status: 202 });
    } catch (error) {
        console.error('[SCAN_URL_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
