import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { runRepoComplianceScan } from '@/lib/worker-functions';

export async function POST(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    try {
        const { repoUrl } = await req.json();

        if (!repoUrl) {
            return new NextResponse('Missing Repo URL', { status: 400 });
        }

        // Create ScanResult record
        const scan = await prisma.scanResult.create({
            data: {
                userId,
                repoName: repoUrl,
                scanType: 'Repo',
                status: 'Queued',
            },
        });

        // Trigger worker asynchronously (fire and forget)
        runRepoComplianceScan(scan.id);

        return NextResponse.json({ scanId: scan.id }, { status: 202 });
    } catch (error) {
        console.error('[SCAN_REPO_ERROR]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
