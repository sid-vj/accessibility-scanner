
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { PayPalProvider } from "@/components/providers/PayPalProvider";
import { PricingCard } from "@/components/billing/PricingCard";

export default async function PricingPage() {
    const { userId } = await auth();
    let userPlan = 'Free';

    if (userId) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { plan: true }
        });
        if (user) userPlan = user.plan;
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <main className="pt-32 pb-24">
                <div className="container-enterprise">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h1 className="text-4xl font-bold tracking-tight text-[#0F172A] sm:text-5xl mb-6">
                            Simple, transparent pricing.
                        </h1>
                        <p className="text-xl text-slate-500 mb-8">
                            Choose the plan that fits your needs. Managed directly via secure checkout.
                        </p>
                    </div>

                    {/* Custom Pricing Table */}
                    <div className="flex flex-col md:flex-row gap-8 justify-center items-start">
                        <PayPalProvider>
                            <PricingCard
                                userId={userId || ''}
                                planName="Starter"
                                price="$29"
                                features={[
                                    '10 Repository Scans / mo',
                                    '50 AI Fix Generations / mo',
                                    'Max 20 pages per scan',
                                    'Standard Web Report',
                                    'Email Support'
                                ]}
                                currentPlan={userPlan === 'Starter' ? 'Starter' : undefined}
                            />
                            <PricingCard
                                userId={userId || ''}
                                planName="Pro"
                                price="$79"
                                features={[
                                    '30 Repository Scans / mo',
                                    '500 AI Fix Generations / mo',
                                    'Max 100 pages per scan',
                                    'PDF Report Export',
                                    'Priority Support'
                                ]}
                                currentPlan={userPlan === 'Pro' ? 'Pro' : undefined}
                            />
                        </PayPalProvider>
                    </div>
                </div>

                <div className="mt-16 text-center">
                    <p className="text-lg text-slate-600">
                        Looking for Enterprise or have questions? Email us at <a href="mailto:support@accessify-ai.com" className="text-blue-600 font-medium hover:underline">support@accessify-ai.com</a>
                    </p>
                </div>
            </main>
        </div>
    );
}
