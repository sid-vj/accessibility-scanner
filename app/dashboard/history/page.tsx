import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { HistoryClient } from './HistoryClient';

export default async function HistoryPage() {
    const { userId } = await auth();

    if (!userId) {
        return <div>Please sign in</div>;
    }

    // Fetch user's scans from database
    const scans = await prisma.scanResult.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: {
            manualChecklist: {
                select: {
                    completedAt: true,
                    checklistData: true
                }
            }
        }
    });

    return <HistoryClient scans={scans} />;
}
