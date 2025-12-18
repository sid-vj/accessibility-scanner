"use client";

import { Check } from "lucide-react";
import Link from "next/link";

export function Pricing() {
    const tiers = [
        {
            name: "Starter",
            id: "starter",
            href: "/sign-up",
            price: "$29",
            description: "For solo developers and freelancers.",
            features: [
                "5 Repository Scans / mo",
                "50 AI Fix Generations / mo",
                "Max 20 pages per scan",
                "Standard Web Report",
                "Email Support",
            ],
            featured: false,
        },
        {
            name: "Pro",
            id: "pro",
            href: "/sign-up",
            price: "$79",
            description: "For agencies and growing startups.",
            features: [
                "20 Repository Scans / mo",
                "500 AI Fix Generations / mo",
                "Max 100 pages per scan",
                "PDF Report Export (Resellable)",
                "Priority Scan Queue",
                "Priority Support",
            ],
            featured: true,
            badge: "Most Popular",
        },
        {
            name: "Enterprise",
            id: "enterprise",
            href: "/contact",
            price: "Custom",
            description: "For large organizations and compliance teams.",
            features: [
                "Unlimited Scans",
                "Unlimited AI Fixes",
                "Custom Scan Depth",
                "SSO & SAML",
                "Dedicated Account Manager",
                "SLA & Audit Logs",
            ],
            featured: false,
        },
    ];

    return (
        <section className="py-24 bg-white border-t border-slate-200" id="pricing">
            <div className="container-enterprise">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl mb-4">
                        Simple, transparent pricing.
                    </h2>
                    <p className="text-lg text-slate-500">
                        Choose the plan that fits your needs. Upgrade or cancel anytime.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {tiers.map((tier) => (
                        <div
                            key={tier.id}
                            className={`relative flex flex-col p-8 rounded-2xl transition-all ${tier.featured
                                    ? "bg-[#0071E3] text-white shadow-xl scale-105 z-10"
                                    : "bg-white text-[#0F172A] border border-slate-200 shadow-sm hover:shadow-md"
                                }`}
                        >
                            {tier.featured && (
                                <div className="absolute top-0 right-0 mt-0 mr-0">
                                    <div className="bg-blue-800/30 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-2xl backdrop-blur-sm border-l border-b border-blue-400/20">
                                        {tier.badge}
                                    </div>
                                </div>
                            )}

                            <div className="mb-8">
                                <h3 className={`text-xl font-bold ${tier.featured ? 'text-white' : 'text-[#0F172A]'}`}>{tier.name}</h3>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-5xl font-bold tracking-tight">
                                        {tier.price}
                                    </span>
                                    {tier.price !== "Custom" && (
                                        <span className={`text-base ${tier.featured ? 'text-blue-100' : 'text-slate-500'}`}>/mo</span>
                                    )}
                                </div>
                                <p className={`mt-4 text-sm ${tier.featured ? 'text-blue-100' : 'text-slate-500'}`}>{tier.description}</p>
                            </div>

                            <ul className="mb-10 space-y-4 flex-1">
                                {tier.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-3">
                                        <Check className={`h-5 w-5 flex-shrink-0 ${tier.featured ? 'text-white' : 'text-blue-600'}`} />
                                        <span className={`text-sm ${tier.featured ? 'text-blue-50' : 'text-slate-600'}`}>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href={tier.href}
                                className={`block w-full rounded-lg px-6 py-4 text-center text-sm font-bold transition-all ${tier.featured
                                        ? "bg-white text-blue-700 hover:bg-blue-50 shadow-md"
                                        : "bg-[#0F172A] text-white hover:bg-slate-800"
                                    }`}
                            >
                                {tier.price === "Custom" ? "Contact Team" : "Get Started"}
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
