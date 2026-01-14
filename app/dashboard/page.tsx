import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { DashboardClient } from './DashboardClient';

export default async function Dashboard() {
    const { userId } = await auth();

    if (!userId) {
        return <div>Please sign in</div>;
    }

    try {
        // Simple sequential queries for stability
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return <div>User not found. Please complete onboarding.</div>;
        }

        const projects = await prisma.project.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
        });

        const scans = await prisma.scanResult.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });

        const githubConnection = await prisma.gitHubConnection.findUnique({
            where: { userId },
        });

        // Calculate stats
        const totalScans = scans.length;
        const completedScans = scans.filter(s => s.status === 'Completed');
        const avgScore = completedScans.length > 0
            ? Math.round(completedScans.reduce((sum, s) => sum + (s.score || 0), 0) / completedScans.length)
            : 0;

        const totalIssues = completedScans.reduce((sum, s) => sum + (s.failedComponents?.length || 0), 0);

        const fixableIssues = completedScans.reduce((sum, s) => {
            const report = s.reportJson as any;
            if (!report?.violations) return sum;
            const fixable = report.violations.filter((v: any) =>
                v.impact === 'moderate' || v.impact === 'minor'
            ).length;
            return sum + fixable;
        }, 0);

        const stats = {
            totalScans,
            avgScore,
            totalIssues,
            fixableIssues,
        };

        return <DashboardClient scans={scans} stats={stats} projects={projects} githubConnection={githubConnection} githubClientId={process.env.GITHUB_CLIENT_ID} userEmail={user.email} />;
    } catch (error) {
        console.error('[DASHBOARD_ERROR]', error);
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center p-8">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h1>
                    <p className="text-gray-600">Please try refreshing the page.</p>
                </div>
            </div>
        );
    }
}

