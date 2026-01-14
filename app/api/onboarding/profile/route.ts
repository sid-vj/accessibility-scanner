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
        let dbUser;
        try {
            dbUser = await prisma.user.upsert({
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
        } catch (err: any) {
            // Check for Unique Constraint Violation on 'email'
            if (err.code === 'P2002' && err.meta?.target?.includes('email')) {
                console.log(`[ONBOARDING] Resolving email collision for ${email}...`);
                // This means a record exists with this email but a DIFFERENT id.
                // Since the user is authenticated with this email via Clerk, we treat the new auth as the source of truth.
                // We delete the stale record.
                await prisma.user.delete({
                    where: { email },
                });

                // Retry creation
                dbUser = await prisma.user.create({
                    data: {
                        id: userId,
                        email,
                        name,
                        company,
                        industry,
                        hasCompletedOnboarding: true,
                        isEmailVerified: true,
                    },
                });
            } else {
                throw err;
            }
        }

        return NextResponse.json(dbUser);
    } catch (error) {
        console.error('[ONBOARDING_PROFILE_ERROR]', error);
        return NextResponse.json({ error: `Internal Error: ${(error as Error).message}` }, { status: 500 });
    }
}
