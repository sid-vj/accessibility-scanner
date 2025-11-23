import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    const { userId } = await auth();

    if (!userId) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { githubAccessToken: true },
        });

        return NextResponse.json({
            connected: !!user?.githubAccessToken,
        });
    } catch (error) {
        console.error('[GITHUB_STATUS_ERROR]', error);
        return NextResponse.json({ connected: false });
    }
}
