import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { HistoryClient } from './HistoryClient';

const PAGE_SIZE = 15;

export default async function HistoryPage() {
    const { userId } = await auth();

    if (!userId) {
        return <div>Please sign in</div>;
    }

    // Optimized query: exclude reportJson, add pagination
    const [scans, totalCount] = await Promise.all([
        prisma.scanResult.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: PAGE_SIZE,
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
                // reportJson excluded - loaded on demand
            }
        }),
        prisma.scanResult.count({ where: { userId } })
    ]);

    return <HistoryClient scans={scans} totalCount={totalCount} pageSize={PAGE_SIZE} />;
}

