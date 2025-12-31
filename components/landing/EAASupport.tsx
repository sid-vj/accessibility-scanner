"use client";

import { ShieldCheck, GitBranch, FileText, CheckCircle2, Scale, AlertCircle } from "lucide-react";

export function EAASupport() {
    return (
        <section className="py-24 bg-slate-50 relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-4xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-4 border border-blue-200">
                        <ShieldCheck className="w-4 h-4" />
                        <span>European Accessibility Act (EAA) Compliance</span>
                    </div>
                    <h2 className="text-4xl font-bold text-slate-900 mb-6">
                        Complete EAA Support for Web Applications
                    </h2>
                    <p className="text-lg text-slate-600 leading-relaxed mb-6">
                        The European Accessibility Act (EAA) mandates businesses to ensure web applications meet <strong className="text-slate-900">WCAG 2.1 Level AA standards via EN 301 549</strong>.
                    </p>
                    <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-amber-800 text-sm font-medium">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <span>Compliance is legally required for all EU-facing digital services since <span className="font-bold underline">June 28, 2025</span>.</span>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 max-w-7xl mx-auto items-stretch">
                    {/* Feature 1: Legal Standards */}
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group flex flex-col h-full">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 relative shrink-0">
                            <Scale className="w-6 h-6 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3 min-h-[3.5rem]">
                            Bulletproof Legal Compliance
                        </h3>
                        <p className="text-slate-600 mb-8 text-sm flex-grow">
                            Eliminate legal risk with a platform built strictly on EU regulatory standards. We don't just "improve" accessibility; we validate it against the law.
                        </p>
                        <ul className="space-y-3 mt-auto">
                            <li className="flex items-start gap-2 text-sm text-slate-700 font-medium">
                                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                                <span>EN 301 549 Standard Validation</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm text-slate-700 font-medium">
                                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                                <span>WCAG 2.1 Level AA Guaranteed</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm text-slate-700 font-medium">
                                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                                <span>EU-Compliant Accessibility Statement</span>
                            </li>
                        </ul>
                    </div>

                    {/* Feature 2: CI/CD Integration */}
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group flex flex-col h-full">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-green-50/50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-6 relative shrink-0">
                            <GitBranch className="w-6 h-6 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3 min-h-[3.5rem]">
                            Prevent Violations in CI/CD
                        </h3>
                        <p className="text-slate-600 mb-8 text-sm flex-grow">
                            Stop non-compliant code from ever reaching production. Our automated pipelines act as a firewall against accessibility lawsuits.
                        </p>
                        <ul className="space-y-3 mt-auto">
                            <li className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                                <span>Scan every PR automatically</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                                <span>Block builds on critical errors</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                                <span>Full Git integration (GitHub/GitLab)</span>
                            </li>
                        </ul>
                    </div>

                    {/* Feature 3: Documentation & Reporting */}
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group flex flex-col h-full">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50/50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-6 relative shrink-0">
                            <FileText className="w-6 h-6 text-purple-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3 min-h-[3.5rem]">
                            Audit-Ready Documentation
                        </h3>
                        <p className="text-slate-600 mb-8 text-sm flex-grow">
                            Generate legally binding documentation instantly. Prove your ongoing compliance efforts to regulators and enterprise clients.
                        </p>
                        <ul className="space-y-3 mt-auto">
                            <li className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0" />
                                <span>Automated VPAT & ACRs</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0" />
                                <span>Detailed Audit Trails</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0" />
                                <span>Remediation Progress Certs</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
