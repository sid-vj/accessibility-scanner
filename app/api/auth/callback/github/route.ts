import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Octokit } from 'octokit';

export async function GET(req: Request) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');

    if (!code) {
        return NextResponse.json({ error: 'Missing code' }, { status: 400 });
    }

    try {
        // Exchange code for access token
        const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
            }),
        });

        const tokenData = await tokenResponse.json();

        if (tokenData.error) {
            return NextResponse.json({ error: tokenData.error_description }, { status: 400 });
        }

        const accessToken = tokenData.access_token;

        // Fetch GitHub user profile
        const octokit = new Octokit({ auth: accessToken });
        const { data: githubUser } = await octokit.rest.users.getAuthenticated();

        // Store connection in database
        await prisma.gitHubConnection.upsert({
            where: { userId },
            update: {
                accessToken,
                githubUserId: String(githubUser.id),
                username: githubUser.login,
            },
            create: {
                userId,
                accessToken,
                githubUserId: String(githubUser.id),
                username: githubUser.login,
            },
        });

        // Redirect back to dashboard
        return NextResponse.redirect(new URL('/dashboard', req.url));
    } catch (error) {
        console.error('[GITHUB_CONNECT_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
