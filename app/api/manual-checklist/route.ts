import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const scanId = searchParams.get('scanId');

        if (!scanId) {
            return NextResponse.json({ error: 'scanId is required' }, { status: 400 });
        }

        // Verify the scan belongs to the user
        const scan = await prisma.scanResult.findFirst({
            where: { id: scanId, userId },
        });

        if (!scan) {
            return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
        }

        // Get the checklist
        const checklist = await prisma.manualChecklist.findUnique({
            where: { scanId },
        });

        return NextResponse.json({ checklist });
    } catch (error) {
        console.error('[MANUAL_CHECKLIST_GET]', error);
        return NextResponse.json(
            { error: 'Failed to fetch checklist' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { scanId, checklistData, markComplete, notes } = body;

        if (!scanId || !checklistData) {
            return NextResponse.json(
                { error: 'scanId and checklistData are required' },
                { status: 400 }
            );
        }

        // Verify the scan belongs to the user
        const scan = await prisma.scanResult.findFirst({
            where: { id: scanId, userId },
        });

        if (!scan) {
            return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
        }

        // Upsert the checklist
        const checklist = await prisma.manualChecklist.upsert({
            where: { scanId },
            update: {
                checklistData,
                notes: notes || null,
                completedAt: markComplete ? new Date() : undefined,
            },
            create: {
                scanId,
                checklistData,
                notes: notes || null,
                completedAt: markComplete ? new Date() : null,
            },
        });

        return NextResponse.json({ success: true, checklist });
    } catch (error) {
        console.error('[MANUAL_CHECKLIST_POST]', error);
        return NextResponse.json(
            { error: 'Failed to save checklist' },
            { status: 500 }
        );
    }
}
