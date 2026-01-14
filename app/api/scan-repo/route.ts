import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { runRepoComplianceScan } from '@/lib/workers/repo-worker';
import { generateScanId } from '@/lib/utils/scan-id';

export async function POST(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { projectId, repositoryId, repoName, standards } = await req.json();

        let targetProjectId = projectId;
        let targetRepoName = repoName;

        // If no projectId provided, we need to find or create a project
        if (!targetProjectId) {
            if (!repositoryId || !repoName) {
                return NextResponse.json({ error: 'Repository ID and Name are required when no Project ID is provided' }, { status: 400 });
            }

            // Check if a project already exists for this repo
            // We'll search by githubRepoName (or could use githubRepoId if populated)
            const existingProject = await prisma.project.findFirst({
                where: {
                    userId,
                    githubRepoName: repoName
                }
            });

            if (existingProject) {
                targetProjectId = existingProject.id;
            } else {
                // Create a new project
                // We need a domain for the unique constraint. We'll use the GitHub URL.
                const domain = `https://github.com/${repoName}`;

                // Check if domain already exists (unlikely for a new repo, but good to be safe)
                const existingDomainProject = await prisma.project.findFirst({
                    where: { userId, domain }
                });

                if (existingDomainProject) {
                    targetProjectId = existingDomainProject.id;
                    // Update it to link the repo if not linked? 
                    // For now, let's just use it.
                } else {
                    const newProject = await prisma.project.create({
                        data: {
                            userId,
                            name: repoName, // Use repo name as project name
                            domain,
                            githubRepoId: repositoryId,
                            githubRepoName: repoName
                        }
                    });
                    targetProjectId = newProject.id;
                }
            }
        }

        // Check Plan Limits
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser) {
            const { getPlanLimits } = await import('@/lib/plans');
            const limits = getPlanLimits(dbUser.plan, dbUser.email);

            if (dbUser.scanCount >= limits.maxScans) {
                return NextResponse.json(
                    { error: 'Scan limit reached for your plan.', code: 'LIMIT_REACHED' },
                    { status: 403 }
                );
            }
        }

        // Verify project exists
        const project = await prisma.project.findUnique({
            where: { id: targetProjectId },
        });

        if (!project) {
            return NextResponse.json({ error: 'Project not found' }, { status: 404 });
        }

        // Ensure repo name is set (if we came from projectId path)
        if (!targetRepoName && project.githubRepoName) {
            targetRepoName = project.githubRepoName;
        }

        if (!targetRepoName) {
            return NextResponse.json({ error: 'Project is not linked to a GitHub repository' }, { status: 400 });
        }

        const customId = generateScanId(userId, project.name);

        // Create ScanResult record
        const scan = await prisma.scanResult.create({
            data: {
                userId,
                projectId: targetProjectId,
                repoName: targetRepoName,
                scanType: 'GITHUB_REPO',
                status: 'Queued',
                standards: standards || undefined,
                customId,
            },
        });

        // Increment scan usage
        await prisma.user.update({
            where: { id: userId },
            data: { scanCount: { increment: 1 } }
        });

        // Trigger worker asynchronously
        runRepoComplianceScan(scan.id);

        return NextResponse.json({ scanId: scan.id, projectId: targetProjectId }, { status: 202 });
    } catch (error) {
        console.error('[SCAN_REPO_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
