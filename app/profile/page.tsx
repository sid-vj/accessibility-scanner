
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ProfileForm } from "./ProfileForm";
import { UsageOverview } from "@/components/UsageOverview";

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
            <div className="container mx-auto max-w-6xl px-4">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#1D1D1F]">Profile & Settings</h1>
                    <p className="mt-2 text-gray-500">Manage your personal information, usage, and subscription.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Usage & Billing */}
                    <div className="space-y-8">
                        <UsageOverview
                            planName={user.plan}
                            scanCount={user.scanCount}
                            fixCount={user.fixCount}
                            userEmail={user.email}
                        />

                        {/* Subscription Management Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                            <h2 className="text-lg font-bold text-slate-900 mb-4">Subscription</h2>
                            <p className="text-sm text-slate-500 mb-6">
                                Manage your payment method, billing history, and plan details safely via Clerk.
                            </p>
                            <div className="flex flex-col gap-3">
                                <Link
                                    href={process.env.NEXT_PUBLIC_CLERK_PAYMENT_LINK_PRO || '/pricing'}
                                    target={process.env.NEXT_PUBLIC_CLERK_PAYMENT_LINK_PRO ? "_blank" : undefined}
                                    className="w-full inline-flex justify-center items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                                >
                                    Manage Subscription
                                </Link>
                                <p className="text-xs text-center text-slate-400">
                                    Secured by Clerk & Stripe
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Profile Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                            <h2 className="text-xl font-bold text-slate-900 mb-6">Personal Details</h2>
                            <ProfileForm user={user} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
