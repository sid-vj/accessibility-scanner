import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ scanId: string }> }
) {
    const { userId } = await auth();

    if (!userId) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    try {
        const { scanId } = await params;

        // Fetch scan result
        const scan = await prisma.scanResult.findUnique({
            where: { id: scanId },
            select: {
                id: true,
                userId: true,
                targetUrl: true,
                projectId: true,
                repoName: true,
                scanType: true,
                status: true,
                score: true,
                failedComponents: true,
                reportJson: true,
                manualChecklist: {
                    select: {
                        completedAt: true // Needed for Verified badge
                    }
                },
                customId: true,
                createdAt: true,
            },
        });

        if (!scan) {
            return new NextResponse('Scan not found', { status: 404 });
        }

        // Verify user owns this scan
        if (scan.userId !== userId) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        return NextResponse.json(scan);
    } catch (error) {
        console.error('[SCAN_STATUS_ERROR]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
