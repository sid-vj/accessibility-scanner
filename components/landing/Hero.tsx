"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function Hero() {
    return (
        <section className="relative pt-32 pb-24 overflow-hidden bg-white">
            <div className="container-enterprise relative z-10">
                <div className="text-center max-w-4xl mx-auto">
                    {/* Trust Pill */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-8 border border-blue-100">
                        <span className="flex h-2 w-2 rounded-full bg-blue-600"></span>
                        Enterprise-Ready Infrastructure
                    </div>

                    {/* Headline */}
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-[#0F172A] mb-8 leading-[1.1]">
                        Automated Accessibility for <br />
                        <span className="text-blue-600">Scale-Ups & Enterprises.</span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
                        The comprehensive platform for continuous accessibility compliance.
                        Protect your brand, mitigate legal risk, and build for everyone.
                    </p>

                    {/* CTAs */}
                    <div className="flex flex-col items-center gap-4 mb-16">
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/sign-up"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-[#0071E3] text-white rounded-lg font-semibold hover:bg-[#0077ED] transition-colors shadow-sm hover:shadow-md"
                            >
                                Get Started for Free
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/book-demo"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0F172A] border border-slate-200 rounded-lg font-semibold hover:bg-slate-50 transition-colors shadow-sm"
                            >
                                Book a Demo
                            </Link>
                        </div>
                        <p className="text-sm text-slate-400 font-medium">
                            Free tier: 2 scans • 10 pages per scan • No credit card
                        </p>
                    </div>

                    {/* Trust Signals */}
                    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-slate-500 font-medium">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-blue-600" />
                            <span>SOC 2 Type II Ready</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-blue-600" />
                            <span>WCAG 2.2 AA & AAA</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-blue-600" />
                            <span>CI/CD Integration</span>
                        </div>
                    </div>
                </div>

                {/* Interface Preview (CSS Only) */}
                <div className="mt-20 mx-auto max-w-5xl animate-enter delay-200">
                    <div className="relative rounded-t-xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden aspect-[16/9] sm:aspect-[2/1]">
                        {/* Window Controls */}
                        <div className="absolute top-0 left-0 right-0 h-10 bg-slate-800/50 flex items-center px-4 gap-2 border-b border-slate-700">
                            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                        </div>

                        {/* Abstract Interface Content */}
                        <div className="absolute top-10 inset-x-0 bottom-0 bg-slate-900 p-8 flex gap-6">
                            {/* Sidebar */}
                            <div className="w-48 hidden sm:block">
                                <div className="h-4 w-24 bg-slate-800 rounded mb-6"></div>
                                <div className="space-y-3">
                                    <div className="h-3 w-full bg-slate-800/50 rounded"></div>
                                    <div className="h-3 w-full bg-slate-800/50 rounded"></div>
                                    <div className="h-3 w-¾ bg-slate-800/50 rounded"></div>
                                </div>
                            </div>

                            {/* Main Content */}
                            <div className="flex-1 bg-slate-950 rounded-lg border border-slate-800 p-6">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="h-5 w-32 bg-blue-600/20 rounded-full flex items-center px-2">
                                        <div className="h-2 w-16 bg-blue-500 rounded"></div>
                                    </div>
                                    <div className="h-8 w-24 bg-blue-600 rounded"></div>
                                </div>

                                {/* Data Table Mockup */}
                                <div className="space-y-4">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="flex items-center gap-4 p-3 border-b border-slate-800/50">
                                            <div className="w-8 h-8 rounded bg-slate-800"></div>
                                            <div className="flex-1 h-3 bg-slate-800 rounded"></div>
                                            <div className="w-16 h-3 bg-slate-800 rounded"></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section >
    );
}
