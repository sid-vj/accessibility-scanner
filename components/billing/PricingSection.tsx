"use client";

import { useState } from "react";
import { PricingCard } from "@/components/billing/PricingCard";
import { PayPalProvider } from "@/components/providers/PayPalProvider";

interface PricingSectionProps {
    userId: string | null;
    userPlan: string;
}

export function PricingSection({ userId, userPlan }: PricingSectionProps) {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

    const starterPrice = billingCycle === 'monthly' ? '$29' : '$300';
    const proPrice = billingCycle === 'monthly' ? '$79' : '$800';

    const period = billingCycle === 'monthly' ? '/month' : '/year';
    const starterCaption = billingCycle === 'annual' ? 'Equivalent to $25/month' : '';
    const proCaption = billingCycle === 'annual' ? 'Equivalent to $66.67/month' : '';

    return (
        <div className="flex flex-col items-center">
            {/* Billing Toggle */}
            <div className="flex items-center space-x-4 mb-8 bg-white p-1 rounded-full border border-slate-200">
                <button
                    onClick={() => setBillingCycle('monthly')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${billingCycle === 'monthly'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                        }`}
                >
                    Monthly
                </button>
                <button
                    onClick={() => setBillingCycle('annual')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${billingCycle === 'annual'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                        }`}
                >
                    Annual <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">-15%</span>
                </button>
            </div>

            {/* Pricing Cards */}
            <div className="flex flex-col md:flex-row gap-8 justify-center items-start w-full">
                <PayPalProvider>
                    <PricingCard
                        userId={userId || ''}
                        planName="Starter"
                        price={starterPrice}
                        features={[
                            '10 Repository Scans / mo',
                            '50 AI Fix Generations / mo',
                            'Max 20 pages per scan',
                            'Standard Web Report',
                            'Email Support'
                        ]}
                        currentPlan={userPlan === 'Starter' ? 'Starter' : undefined}
                        billingCycle={billingCycle}
                        period={period}
                        caption={starterCaption}
                    />
                    <PricingCard
                        userId={userId || ''}
                        planName="Pro"
                        price={proPrice}
                        features={[
                            '30 Repository Scans / mo',
                            '500 AI Fix Generations / mo',
                            'Max 100 pages per scan',
                            'PDF Report Export',
                            'Priority Support'
                        ]}
                        currentPlan={userPlan === 'Pro' ? 'Pro' : undefined}
                        billingCycle={billingCycle}
                        period={period}
                        caption={proCaption}
                    />
                </PayPalProvider>
            </div>


        </div>
    );
}
