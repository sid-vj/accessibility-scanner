import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const skip = parseInt(searchParams.get('skip') || '0');
    const take = parseInt(searchParams.get('take') || '10');

    try {
        const scans = await prisma.scanResult.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
            select: {
                id: true,
                userId: true,
                projectId: true,
                targetUrl: true,
                repoName: true,
                scanType: true,
                status: true,
                score: true,
                failedComponents: true,
                customId: true,
                standards: true,
                createdAt: true,
                manualChecklist: {
                    select: {
                        completedAt: true,
                        checklistData: true
                    }
                }
            }
        });

        return NextResponse.json(scans);
    } catch (error) {
        console.error('[SCANS_LIST_ERROR]', error);
        return NextResponse.json({ error: 'Failed to fetch scans' }, { status: 500 });
    }
}
