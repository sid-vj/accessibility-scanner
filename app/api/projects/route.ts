import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { name, domain, githubRepoId, githubRepoName } = await req.json();

        if (!name || !domain) {
            return NextResponse.json({ error: 'Name and Domain are required' }, { status: 400 });
        }

        // Ensure domain starts with http/https
        let cleanDomain = domain.trim();
        if (!cleanDomain.startsWith('http://') && !cleanDomain.startsWith('https://')) {
            cleanDomain = `https://${cleanDomain}`;
        }

        // Create project
        const project = await prisma.project.create({
            data: {
                userId,
                name,
                domain: cleanDomain,
                // @ts-ignore
                githubRepoId,
                // @ts-ignore
                githubRepoName,
            },
        });

        // Mark onboarding as complete when first project is created
        await prisma.user.update({
            where: { id: userId },
            data: { hasCompletedOnboarding: true },
        }).catch(err => {
            // Log but don't fail if user update fails
            console.warn('[PROJECT_CREATE] Failed to update onboarding status:', err);
        });

        return NextResponse.json(project);
    } catch (error: any) {
        console.error('[PROJECT_CREATE_ERROR]', error);
        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Project with this domain already exists' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const projects = await prisma.project.findMany({
            where: {
                userId,
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });

        return NextResponse.json(projects);
    } catch (error) {
        console.error('[PROJECT_FETCH_ERROR]', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
