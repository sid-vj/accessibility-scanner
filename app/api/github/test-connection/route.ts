import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Octokit } from 'octokit';

export async function GET() {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const connection = await prisma.gitHubConnection.findUnique({
            where: { userId },
        });

        if (!connection) {
            return NextResponse.json({ error: 'No GitHub connection found' }, { status: 404 });
        }

        const octokit = new Octokit({ auth: connection.accessToken });

        // Try to fetch the authenticated user
        await octokit.rest.users.getAuthenticated();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error testing GitHub connection:', error);
        return NextResponse.json({ error: 'Connection test failed' }, { status: 500 });
    }
}
