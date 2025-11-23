import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.redirect(new URL('/sign-in', req.url));
    }

    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');

    if (!code) {
        return new NextResponse('Missing code parameter', { status: 400 });
    }

    try {
        // Exchange code for access token
        const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
            }),
        });

        const tokenData = await tokenResponse.json();

        if (tokenData.error || !tokenData.access_token) {
            console.error('[GITHUB_OAUTH_ERROR]', tokenData);
            return new NextResponse('Failed to get access token', { status: 500 });
        }

        // Get user email from GitHub API
        const userResponse = await fetch('https://api.github.com/user', {
            headers: {
                Authorization: `Bearer ${tokenData.access_token}`,
            },
        });
        const githubUser = await userResponse.json();

        // Store token in database
        await prisma.user.upsert({
            where: { id: userId },
            update: { githubAccessToken: tokenData.access_token },
            create: {
                id: userId,
                email: githubUser.email || `${userId}@placeholder.com`,
                githubAccessToken: tokenData.access_token,
            },
        });

        return NextResponse.redirect(new URL('/dashboard', req.url));
    } catch (error) {
        console.error('[GITHUB_CALLBACK_ERROR]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
