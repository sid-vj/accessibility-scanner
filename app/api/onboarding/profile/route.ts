import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { name, company, industry } = await req.json();

        if (!name || !company || !industry) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const email = user.emailAddresses[0]?.emailAddress;

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // Update or create user profile
        const dbUser = await prisma.user.upsert({
            where: { id: userId },
            update: {
                name,
                company,
                industry,
                hasCompletedOnboarding: true,
                isEmailVerified: true,
            },
            create: {
                id: userId,
                email,
                name,
                company,
                industry,
                hasCompletedOnboarding: true,
                isEmailVerified: true,
            },
        });

        return NextResponse.json(dbUser);
    } catch (error) {
        console.error('[ONBOARDING_PROFILE_ERROR]', error);
        return NextResponse.json({ error: `Internal Error: ${(error as Error).message}` }, { status: 500 });
    }
}
