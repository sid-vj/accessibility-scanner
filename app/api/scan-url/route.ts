import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { runWebComplianceScan } from '@/lib/workers/scan-worker';
import { generateScanId } from '@/lib/utils/scan-id';

export async function POST(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { url, projectId } = await req.json();

        if (!url) {
            return NextResponse.json({ error: 'Missing URL' }, { status: 400 });
        }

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
                scanType: 'URL',
                status: 'Queued',
                customId,
            },
        });

        // Trigger worker asynchronously (fire and forget)
        runWebComplianceScan(scan.id);

        return NextResponse.json({ scanId: scan.id }, { status: 202 });
    } catch (error) {
        console.error('[SCAN_URL_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
