import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { DashboardClient } from './DashboardClient';

export default async function Dashboard() {
    const { userId } = await auth();

    if (!userId) {
        return <div>Please sign in</div>;
    }

    // Optimize: Single query to fetch user and all related dashboard data
    const userData = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            // Fetch recent scans
            scans: {
                orderBy: { createdAt: 'desc' },
                take: 50
            },
            // Fetch projects
            projects: {
                orderBy: { updatedAt: 'desc' }
            },
            // Fetch GitHub connection
            githubConnection: true
        }
    });

    if (!userData) {
        return <div>User not found</div>;
    }

    const { scans, projects, githubConnection } = userData;

    // Calculate stats (Global)
    const totalScans = scans.length;
    const completedScans = scans.filter(s => s.status === 'Completed');
    const avgScore = completedScans.length > 0
        ? Math.round(completedScans.reduce((sum, s) => sum + (s.score || 0), 0) / completedScans.length)
        : 0;

    const totalIssues = completedScans.reduce((sum, s) => sum + (s.failedComponents?.length || 0), 0);

    // Count fixable issues (moderate + minor impacts)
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

    return <DashboardClient scans={scans} stats={stats} projects={projects} githubConnection={githubConnection} githubClientId={process.env.GITHUB_CLIENT_ID} userEmail={userData.email} />;
}
