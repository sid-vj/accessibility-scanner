import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Octokit } from 'octokit';

export async function GET(req: Request) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const connection = await prisma.gitHubConnection.findUnique({
            where: { userId },
        });

        if (!connection) {
            return NextResponse.json({ error: 'GitHub not connected' }, { status: 400 });
        }

        const octokit = new Octokit({ auth: connection.accessToken });
        const { data: repos } = await octokit.rest.repos.listForAuthenticatedUser({
            sort: 'updated',
            per_page: 100,
            visibility: 'all',
        });

        const formattedRepos = repos.map((repo: any) => ({
            id: String(repo.id),
            name: repo.full_name,
            url: repo.html_url,
            private: repo.private,
        }));

        return NextResponse.json({ repos: formattedRepos });
    } catch (error) {
        console.error('[GITHUB_REPOS_ERROR]', error);
        return NextResponse.json({ error: 'Failed to fetch repositories' }, { status: 500 });
    }
}
