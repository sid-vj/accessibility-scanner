"use client";

import { ArrowUpRight, TrendingDown } from "lucide-react";

export function ImpactStats() {
    return (
        <section className="py-24 bg-slate-50 border-t border-slate-200">
            <div className="container-enterprise">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[#0F172A] mb-6">
                        Don't leave money on the table.
                    </h2>
                    <p className="text-xl text-slate-500 leading-relaxed">
                        Turn accessibility into your <span className="text-blue-600 font-semibold">competitive advantage</span>.
                        The numbers speak for themselves.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {/* Stat Card 1 */}
                    <div className="group bg-white rounded-xl p-8 border border-slate-200 shadow-sm transition-all hover:border-blue-200 hover:shadow-md">
                        <div className="flex items-start justify-between mb-8">
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <ArrowUpRight className="w-8 h-8" />
                            </div>
                            <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 text-sm font-medium rounded-full">
                                Engagement
                            </span>
                        </div>
                        <div className="space-y-3 mb-6">
                            <div className="flex items-baseline gap-3">
                                <span className="text-5xl font-bold text-blue-600 tracking-tight">22%</span>
                                <span className="text-lg text-slate-500 font-medium">longer sessions</span>
                            </div>
                            <div className="flex items-baseline gap-3">
                                <span className="text-5xl font-bold text-blue-600 tracking-tight">18%</span>
                                <span className="text-lg text-slate-500 font-medium">lower bounce rates</span>
                            </div>
                        </div>
                        <p className="text-slate-600 leading-relaxed">
                            Accessible sites in 2026 retain users longer and reduce abandonment. Better experience means better business.
                        </p>
                    </div>

                    {/* Stat Card 2 */}
                    <div className="group bg-white rounded-xl p-8 border border-slate-200 shadow-sm transition-all hover:border-blue-200 hover:shadow-md">
                        <div className="flex items-start justify-between mb-8">
                            <div className="p-3 bg-red-50 rounded-lg text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors">
                                <TrendingDown className="w-8 h-8" />
                            </div>
                            <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 text-sm font-medium rounded-full">
                                Lost Revenue
                            </span>
                        </div>
                        <div className="mb-6">
                            <div className="flex items-baseline gap-2 mb-2">
                                <span className="text-5xl font-bold text-blue-600 tracking-tight">£2 Billion</span>
                            </div>
                            <p className="text-lg text-slate-500 font-medium">($2.5B) lost per month in the UK alone</p>
                        </div>
                        <p className="text-slate-600 leading-relaxed">
                            Businesses are losing billions by ignoring the disabled demographic. Accessibility isn't just compliance—it's market share.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
