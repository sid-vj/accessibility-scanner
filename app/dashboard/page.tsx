import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { DashboardClient } from './DashboardClient';

export default async function Dashboard() {
    const { userId } = await auth();

    if (!userId) {
        return <div>Please sign in</div>;
    }

    // Fetch user details for admin check
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    // Fetch user's projects
    const projects = await prisma.project.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
    });

    // Fetch user's scans from database
    const scans = await prisma.scanResult.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50, // Increased limit to allow filtering
    });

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

    // Fetch GitHub connection
    const githubConnection = await prisma.gitHubConnection.findUnique({
        where: { userId },
    });

    return <DashboardClient scans={scans} stats={stats} projects={projects} githubConnection={githubConnection} githubClientId={process.env.GITHUB_CLIENT_ID} userEmail={user?.email} />;
}
