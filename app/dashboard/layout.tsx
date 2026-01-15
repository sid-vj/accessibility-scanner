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
    // create them with onboarding completed (they're returning users)
    if (!user) {
        const clerkUser = await currentUser();
        if (clerkUser) {
            user = await prisma.user.create({
                data: {
                    id: userId,
                    email: clerkUser.emailAddresses[0]?.emailAddress || '',
                    name: clerkUser.fullName || '',
                    hasCompletedOnboarding: true,
                    isEmailVerified: true,
                },
            });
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
            where: { userId },
        });

        // If they have projects, they've completed onboarding - fix the flag
        if (projectCount > 0) {
            await prisma.user.update({
                where: { id: userId },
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
