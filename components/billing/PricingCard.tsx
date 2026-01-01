'use client';

import { PayPalButtons } from '@paypal/react-paypal-js';
import { useState } from 'react';

interface PricingCardProps {
    planName: 'Starter' | 'Pro';
    price: string;
    features: string[];
    currentPlan?: string;
    userId: string;
    billingCycle?: 'monthly' | 'annual';
    period?: string;
    caption?: string;
}

export function PricingCard({ planName, price, features, currentPlan, userId, billingCycle = 'monthly', period = '/month', caption }: PricingCardProps) {
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<boolean>(false);

    const isCurrentPlan = currentPlan === planName;

    return (
        <div className={`p-6 bg-white rounded-2xl border ${isCurrentPlan ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-100'} shadow-sm`}>
            <h3 className="text-xl font-bold text-slate-900">{planName}</h3>
            <div className="mt-2 text-slate-900">
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">{price}</span>
                    <span className="text-sm text-slate-500">{period}</span>
                </div>
                {caption && <p className="text-sm text-slate-500 mt-1 font-medium text-green-600">{caption}</p>}
            </div>
            <ul className="mt-6 space-y-4">
                {features.map((feature) => (
                    <li key={feature} className="flex items-start text-sm text-slate-600">
                        <svg className="w-5 h-5 mr-2 text-green-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                    </li>
                ))}
            </ul>

            <div className="mt-8">
                {isCurrentPlan ? (
                    <button disabled className="w-full py-2 bg-green-50 text-green-700 font-medium rounded-lg text-sm">
                        Current Plan
                    </button>
                ) : (
                    <div className="w-full relative z-0">
                        <PayPalButtons
                            style={{ shape: 'rect', color: 'blue', layout: 'vertical', label: 'subscribe' }}
                            createSubscription={(data, actions) => {
                                return fetch('/api/paypal/create-subscription', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ planName, billingCycle })
                                })
                                    .then(res => res.json())
                                    .then(data => {
                                        return actions.subscription.create({
                                            'plan_id': data.planId,
                                            'custom_id': userId
                                        });
                                    });
                            }}
                            onApprove={async (data, actions) => {
                                setSuccess(true);
                                alert('Subscription successful! Your account will be updated shortly.');
                                window.location.reload();
                            }}
                            onError={(err) => {
                                console.error(err);
                                setError('Payment failed. Please try again.');
                            }}
                        />
                    </div>
                )}
                {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
                {success && <p className="mt-2 text-xs text-green-600">Subscribed successfully!</p>}
            </div>
        </div>
    );
}
