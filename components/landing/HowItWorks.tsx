"use client";

import { Link2, Search, Zap } from "lucide-react";

export function HowItWorks() {
    const steps = [
        {
            number: "01",
            title: "Connect",
            description: "Securely connect your GitHub repository or enter a domain URL. We support all modern frameworks.",
            icon: Link2
        },
        {
            number: "02",
            title: "Scan",
            description: "Our engine performs a deep compliance audit against WCAG 2.1, 2.2, and Section 508 standards.",
            icon: Search
        },
        {
            number: "03",
            title: "Resolve",
            description: "Get prioritized issues with code-level fix suggestions. Push changes and verify instantly.",
            icon: Zap
        }
    ];

    return (
        <section className="py-24 bg-white" id="how-it-works">
            <div className="container-enterprise">
                <div className="text-center mb-20 max-w-3xl mx-auto">
                    <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl mb-4">
                        How Accessify works
                    </h2>
                    <p className="text-lg text-slate-500">
                        Three simple steps to continuous accessibility compliance.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
                    {/* Connector Line (Desktop) */}
                    <div className="hidden md:block absolute top-[28px] left-[16%] right-[16%] h-[2px] bg-slate-100 z-0"></div>

                    {steps.map((step, index) => (
                        <div key={index} className="relative z-10 flex flex-col items-center text-center group">
                            <div className="w-16 h-16 rounded-full bg-white border-2 border-slate-100 flex items-center justify-center text-blue-600 mb-6 shadow-sm group-hover:border-blue-500 group-hover:text-blue-600 transition-colors">
                                <step.icon className="w-6 h-6" />
                            </div>

                            <h3 className="text-xl font-bold text-[#0F172A] mb-3">
                                {step.title}
                            </h3>
                            <p className="text-slate-500 leading-relaxed max-w-sm px-4">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
