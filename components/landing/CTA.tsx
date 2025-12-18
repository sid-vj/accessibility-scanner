"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CTA() {
    return (
        <section className="py-24 bg-white relative">
            <div className="container-enterprise">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl p-8 md:p-16 text-center relative overflow-hidden">
                    {/* Subtle Background Accent */}
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-indigo-600" />
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50" />

                    <div className="relative z-10 max-w-2xl mx-auto">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[#0F172A] mb-6">
                            Ready to ship accessible products?
                        </h2>
                        <p className="text-lg text-slate-500 mb-10">
                            Join forward-thinking engineering teams building inclusive digital experiences. Get started free today.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/sign-up"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-[#0071E3] text-white rounded-lg font-semibold hover:bg-[#0077ED] transition-all shadow-md hover:translate-y-[-1px]"
                            >
                                Get Started Free
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 px-8 py-4 text-[#0F172A] font-semibold hover:text-blue-600 transition-colors"
                            >
                                Contact Sales
                            </Link>
                        </div>

                        <p className="mt-8 text-sm text-slate-400">
                            Free tier includes 2 scans • Up to 10 pages per scan • No credit card required
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
