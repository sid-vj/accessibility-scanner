import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
    req: Request,
    { params }: { params: Promise<{ scanId: string }> }
) {
    const { userId } = await auth();
    const { scanId } = await params;

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const scan = await prisma.scanResult.findUnique({
            where: { id: scanId },
        });

        if (!scan) {
            return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
        }

        if (scan.userId !== userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        // Only allow cancelling if Queued or Processing (though we mostly use Queued)
        if (scan.status !== 'Queued' && scan.status !== 'Processing') {
            // If already completed or failed, we can't really cancel, but we could allow deleting? 
            // User asked for "cancel", implies stopping a running/queued process.
            // If it's already done, we just return current status.
            return NextResponse.json({ message: 'Scan already finished', status: scan.status }, { status: 409 });
        }

        await prisma.scanResult.update({
            where: { id: scanId },
            data: { status: 'Cancelled' },
        });

        return NextResponse.json({ status: 'Cancelled' });
    } catch (error) {
        console.error('[CANCEL_SCAN_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
