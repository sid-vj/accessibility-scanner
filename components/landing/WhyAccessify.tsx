"use client";

import { Check } from "lucide-react";

export function WhyAccessify() {
    return (
        <section className="py-24 bg-slate-50 border-y border-slate-200">
            <div className="container-enterprise">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    <div className="lg:w-1/2">
                        <div className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-6">
                            Why Accessify
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl mb-6 leading-tight">
                            Built for product teams that <br className="hidden lg:block" />
                            value quality at scale.
                        </h2>
                        <p className="text-lg text-slate-500 mb-8 leading-relaxed">
                            Accessibility isn't just a legal requirement—it's a marker of software craftsmanship. top engineering organizations use Accessify to ensure their products work for everyone, without slowing down shipping velocity.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[
                                "Reduce Legal Risk",
                                "Improve SEO & Usability",
                                "Automate Compliance",
                                "Developer-First API"
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                                        <Check className="w-3 h-3 text-green-600" />
                                    </div>
                                    <span className="font-medium text-[#0F172A]">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:w-1/2 w-full">
                        <div className="relative rounded-2xl bg-white border border-slate-200 shadow-xl p-8 overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <svg width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                            </div>

                            <div className="relative z-10 space-y-6">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <h4 className="font-semibold text-slate-900">Compliance Score</h4>
                                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">98/100</span>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">WCAG 2.1 AA</span>
                                            <span className="text-slate-900 font-medium">Passing</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div className="bg-green-500 h-2 rounded-full w-full"></div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Section 508</span>
                                            <span className="text-slate-900 font-medium">Passing</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div className="bg-green-500 h-2 rounded-full w-[95%]"></div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Aria Best Practices</span>
                                            <span className="text-slate-900 font-medium">Needs Review</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div className="bg-amber-500 h-2 rounded-full w-[85%]"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
