import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProjectProvider } from "@/lib/contexts/ProjectContext";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { userId } = await auth();

    if (!userId) {
        redirect("/");
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    // If user doesn't exist or hasn't completed onboarding, redirect to profile setup
    if (!user || !user.hasCompletedOnboarding) {
        redirect("/onboarding/profile");
    }

    return (
        <ProjectProvider>
            {children}
        </ProjectProvider>
    );
}
