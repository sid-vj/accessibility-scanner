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
                                href="https://calendly.com/accessifyai/product-demo/"
                                target="_blank"
                                rel="noopener noreferrer"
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
                            <span>EN 301 549 (EU) Compliant</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-blue-600" />
                            <span>CI/CD Integration</span>
                        </div>
                    </div>
                </div>
            </div>
        </section >
    );
}
