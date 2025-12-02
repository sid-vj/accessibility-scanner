
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
    const { userId } = await auth();

    if (!userId) {
        redirect("/");
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!user) {
        redirect("/");
    }

    return (
        <div className="min-h-screen bg-[#F5F5F7] py-12">
            <div className="container mx-auto max-w-3xl px-4">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#1D1D1F]">Profile Settings</h1>
                    <p className="mt-2 text-gray-500">Manage your personal information and public profile.</p>
                </div>

                <div className="glass-card rounded-2xl p-8">
                    <ProfileForm user={user} />
                </div>
            </div>
        </div>
    );
}
