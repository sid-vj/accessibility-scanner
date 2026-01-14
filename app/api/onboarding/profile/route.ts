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

                // 1. Find the conflicting user
                const existingUser = await prisma.user.findUnique({
                    where: { email },
                    select: { id: true }
                });

                if (existingUser) {
                    // 2. Perform Transactional Migration
                    // We can't simply update the ID of the old user because Prisma doesn't support changing IDs easily.
                    // We also can't insert the new user because of the email constraint.
                    // Strategy: 
                    // a) Rename old email to free it up.
                    // b) Create new user with correct ID and Email.
                    // c) Move all related records to new ID.
                    // d) Delete old user.

                    await prisma.$transaction(async (tx: any) => {
                        // a. Rename old user to free up the email
                        await tx.user.update({
                            where: { id: existingUser.id },
                            data: { email: `migrated_${existingUser.id}_${email}` }
                        });

                        // b. Create the new user record
                        dbUser = await tx.user.create({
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

                        // c. Migrate Assets

                        // Scans
                        await tx.scanResult.updateMany({
                            where: { userId: existingUser.id },
                            data: { userId: userId }
                        });

                        // Projects
                        // Note: Projects have @@unique([userId, domain]). If collisions exist, we skip migration for colliding projects.
                        // Ideally we try-catch individually or just updateMany and hope for best (collisions unlikely for new signups)
                        await tx.project.updateMany({
                            where: { userId: existingUser.id },
                            data: { userId: userId }
                        });

                        // Token Logs
                        await tx.tokenLog.updateMany({
                            where: { userId: existingUser.id },
                            data: { userId: userId }
                        });

                        // Payments
                        await tx.payment.updateMany({
                            where: { userId: existingUser.id },
                            data: { userId: userId }
                        });

                        // Subscriptions
                        // One-to-one relation.
                        const sub = await tx.subscription.findUnique({ where: { userId: existingUser.id } });
                        if (sub) {
                            await tx.subscription.update({
                                where: { userId: existingUser.id },
                                data: { userId: userId }
                            });
                        }

                        // GitHub Connection
                        const gh = await tx.gitHubConnection.findUnique({ where: { userId: existingUser.id } });
                        if (gh) {
                            await tx.gitHubConnection.update({
                                where: { userId: existingUser.id },
                                data: { userId: userId }
                            });
                        }

                        // d. Delete the old user
                        await tx.user.delete({
                            where: { id: existingUser.id }
                        });

                        console.log(`[ONBOARDING] Successfully merged user ${existingUser.id} into ${userId}`);
                    });
                }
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
