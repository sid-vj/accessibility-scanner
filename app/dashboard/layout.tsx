import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";


export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { userId } = await auth();

    if (!userId) {
        redirect("/");
    }

    let user = await prisma.user.findUnique({
        where: { id: userId },
    });

    // If user doesn't exist in our DB but is authenticated via Clerk,
    // handle potential email collisions from account merges
    if (!user) {
        const clerkUser = await currentUser();
        if (clerkUser) {
            const email = clerkUser.emailAddresses[0]?.emailAddress || '';

            // Check if email exists with a different ID (account merge scenario)
            const existingByEmail = await prisma.user.findUnique({
                where: { email },
            });

            if (existingByEmail && existingByEmail.id !== userId) {
                // Email exists with different ID - this is an account merge
                // Just use the existing user and mark onboarding complete
                user = await prisma.user.update({
                    where: { id: existingByEmail.id },
                    data: { hasCompletedOnboarding: true },
                });
            } else if (!existingByEmail) {
                // No existing user - create new one
                try {
                    user = await prisma.user.create({
                        data: {
                            id: userId,
                            email,
                            name: clerkUser.fullName || '',
                            hasCompletedOnboarding: true,
                            isEmailVerified: true,
                        },
                    });
                } catch (err: any) {
                    // Handle race condition where email was created between check and insert
                    if (err.code === 'P2002') {
                        const retry = await prisma.user.findUnique({ where: { email } });
                        if (retry) {
                            user = retry;
                        }
                    } else {
                        throw err;
                    }
                }
            } else {
                // existingByEmail.id === userId - this shouldn't happen, but handle it
                user = existingByEmail;
            }
        }
    }

    // If still no user, redirect to onboarding
    if (!user) {
        redirect("/onboarding/profile");
    }

    // Check if user has completed onboarding
    // If not, check if they have any projects (legacy users who completed onboarding)
    if (!user.hasCompletedOnboarding) {
        const projectCount = await prisma.project.count({
            where: { userId: user.id },
        });

        // If they have projects, they've completed onboarding - fix the flag
        if (projectCount > 0) {
            await prisma.user.update({
                where: { id: user.id },
                data: { hasCompletedOnboarding: true },
            });
        } else {
            // No projects and no onboarding flag - need to onboard
            redirect("/onboarding/profile");
        }
    }

    return (
        <>{children}</>
    );
}
