"use client";

import { Scan, ShieldCheck, Zap, FileCode, Layers, BarChart3, ArrowRight, ClipboardCheck } from "lucide-react";

const features = [
    {
        title: "Automated Scanning",
        description: "Continuous compliance monitoring for every deployment. Auto-detects WCAG violations.",
        icon: Scan,
    },
    {
        title: "Manual Testing Suite",
        description: "Semi-automated checklist for keyboard navigation, screen reader testing, and assistive tech validation.",
        icon: ClipboardCheck,
    },
    {
        title: "Compliance Standards",
        description: "Built-in rule sets for WCAG 2.1, 2.2, Section 508, EN 301 549 and EAA.",
        icon: ShieldCheck,
    },
    {
        title: "Intelligent Fixes",
        description: "AI-powered remediation suggestions that developers can drop directly into the codebase.",
        icon: Zap,
    },
    {
        title: "CI/CD Integration",
        description: "Block inaccessibility at code level to prevent lawsuits that burn deep",
        icon: FileCode,
    },
    {
        title: "Audit & Reporting",
        description: "Generate accessibility reports to track compliance & keep yourself updated on compliance efforts.",
        icon: BarChart3,
    }
];

export function Features() {
    return (
        <section className="py-24 bg-slate-50 border-t border-slate-200">
            <div className="container-enterprise">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl mb-6">
                        Identify, Audit and Track Web Accessibility Issues at Scale.
                    </h2>
                    <p className="text-lg text-slate-500 mb-10">
                        Discover accessibility gaps to help your team fix and maintain web applications at scale
                    </p>

                    {/* Stats */}
                    <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">WCAG & EN 301 549</div>
                            <div className="text-sm text-slate-500 mt-1">Full Compliance</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">100+</div>
                            <div className="text-sm text-slate-500 mt-1">Accessibility Rules</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">AI-Powered</div>
                            <div className="text-sm text-slate-500 mt-1">Fix Suggestions</div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="group bg-white rounded-xl p-8 border border-slate-200 shadow-sm transition-all hover:shadow-md hover:border-blue-200"
                        >
                            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <feature.icon className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-[#0F172A] mb-3">
                                {feature.title}
                            </h3>
                            <p className="text-slate-500 leading-relaxed text-sm">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
