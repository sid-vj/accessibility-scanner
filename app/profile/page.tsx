import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "./ProfileForm";
import { UsageOverview } from "@/components/UsageOverview";
import { PayPalProvider } from "@/components/providers/PayPalProvider";
import { PricingCard } from "@/components/billing/PricingCard";
import { CancelSubscriptionButton } from "@/components/billing/CancelSubscriptionButton";
import { PauseSubscriptionButton } from "@/components/billing/PauseSubscriptionButton";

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

    // Fetch active subscription
    const subscription = await prisma.subscription.findUnique({
        where: { userId: user.id },
    });

    const hasActiveSubscription = subscription && subscription.status === 'ACTIVE';
    const isPaused = subscription?.status === 'SUSPENDED';
    const canManageSubscription = (hasActiveSubscription || isPaused) && user.plan !== 'Free';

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
                                Manage your plan and billing details.
                            </p>
                            {/* PayPal Subscription Management */}
                            <PayPalProvider>
                                <div className="space-y-4">
                                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Available Plans</h3>
                                    <div className="grid grid-cols-1 gap-4">
                                        <PricingCard
                                            userId={user.id}
                                            planName="Starter"
                                            price="$29"
                                            features={['10 Repo Scans', '50 AI Fixes']}
                                            currentPlan={user.plan === 'Starter' ? 'Starter' : undefined}
                                        />
                                        <PricingCard
                                            userId={user.id}
                                            planName="Pro"
                                            price="$79"
                                            features={['30 Repo Scans', '500 AI Fixes', 'PDF Export']}
                                            currentPlan={user.plan === 'Pro' ? 'Pro' : undefined}
                                        />
                                        {/* Enterprise CTA could go here */}
                                    </div>

                                    {/* Subscription Management Actions */}
                                    {canManageSubscription && (
                                        <div className="border-t border-slate-100 pt-4 space-y-3">
                                            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Manage Subscription</h3>

                                            {/* Pause/Resume Button */}
                                            <PauseSubscriptionButton
                                                isPaused={isPaused}
                                                resumeDate={subscription?.pauseResumeDate?.toISOString()}
                                            />

                                            {/* Cancel Button - only show if not already paused */}
                                            {!isPaused && (
                                                <CancelSubscriptionButton
                                                    isAnnual={subscription?.isAnnual}
                                                    periodEnd={subscription?.currentPeriodEnd?.toISOString()}
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </PayPalProvider>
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
