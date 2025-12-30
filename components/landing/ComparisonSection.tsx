"use client";

import { Check, X, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";

export function ComparisonSection() {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <section className="py-24 bg-white relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 border border-blue-100">
                        <span className="flex h-2 w-2 rounded-full bg-blue-600"></span>
                        Why Accessify AI?
                    </div>
                    <h2 className="text-4xl font-bold text-[#0F172A] mb-4">
                        The Smartest Way to Manage Accessibility
                    </h2>
                    <p className="text-lg text-slate-600">
                        Don't settle for manual audits that expire or risky overlays that don't fix code.
                        Accessify AI provides continuous, code-level compliance.
                    </p>
                </div>

                {/* Comparison Table */}
                <div className="max-w-5xl mx-auto overflow-x-auto bg-white rounded-2xl shadow-xl border border-slate-200">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="p-6 text-sm font-semibold text-slate-500 uppercase tracking-wider w-1/4">Capability</th>
                                <th className="p-6 text-sm font-semibold text-slate-900 w-1/4">
                                    Manual Auditors
                                    <span className="block text-xs text-slate-500 font-normal mt-1">Agencies & Consultants</span>
                                </th>
                                <th className="p-6 text-sm font-semibold text-slate-900 w-1/4">
                                    Widgets
                                    <span className="block text-xs text-slate-500 font-normal mt-1">Overlays & Toolbars</span>
                                </th>
                                <th className="p-6 text-sm font-bold text-blue-600 w-1/4 bg-blue-50/50">
                                    Accessify AI
                                    <span className="block text-xs text-blue-600/80 font-normal mt-1">Continuous Compliance</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            <ComparisonRow
                                feature="Pre-deployment checks"
                                manual="cross"
                                widget="cross"
                                accessify="check"
                            />
                            <ComparisonRow
                                feature="Continuous monitoring"
                                manual="cross"
                                widget="warning"
                                accessify="check"
                            />
                            <ComparisonRow
                                feature="Code-level remediation"
                                manual="warning"
                                widget="cross"
                                accessify="check"
                            />
                            <ComparisonRow
                                feature="CI/CD integration"
                                manual="cross"
                                widget="cross"
                                accessify="check"
                            />
                            <ComparisonRow
                                feature="WCAG beyond basics"
                                manual="warning"
                                widget="cross"
                                accessify="check"
                            />
                            <ComparisonRow
                                feature="Developer trust"
                                manual="warning"
                                widget="cross"
                                accessify="check"
                            />

                            {/* Pricing Row */}
                            <tr className="bg-slate-50/50">
                                <td className="p-6 font-semibold text-slate-900 align-top">
                                    Typical Cost
                                    <p className="text-xs text-slate-500 font-normal mt-1">Annual estimate per site</p>
                                </td>
                                <td className="p-6 align-top">
                                    <div className="font-bold text-slate-900">$10,000+</div>
                                    <div className="text-xs text-slate-500 mt-1">One-time audit</div>
                                </td>
                                <td className="p-6 align-top">
                                    <div className="font-bold text-slate-900">$360 - $600</div>
                                    <div className="text-xs text-slate-500 mt-1">Does not fix code</div>
                                </td>
                                <td className="p-6 bg-blue-50/30 align-top border-l border-blue-100">
                                    <div className="font-bold text-blue-600">Starts at $29/mo</div>
                                    <div className="text-xs text-blue-600/80 mt-1">Less than 1 hr of manual auditing</div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="mt-12 text-center">
                    <button
                        onClick={() => {
                            // In Waitlist-Only mode, we are usually on '/' or '/waitlist' (which redirects to /).
                            // So we should always just scroll to top to show the form.
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 hover:-translate-y-0.5"
                    >
                        Start Verification Now
                    </button>
                    <p className="mt-4 text-sm text-slate-500">
                        Join the waitlist to secure early access pricing.
                    </p>
                </div>
            </div>
        </section>
    );
}

function ComparisonRow({ feature, manual, widget, accessify }: {
    feature: string,
    manual: 'check' | 'cross' | 'warning',
    widget: 'check' | 'cross' | 'warning',
    accessify: 'check' | 'cross' | 'warning'
}) {
    return (
        <tr className="hover:bg-slate-50/50 transition-colors">
            <td className="p-6 text-sm font-medium text-slate-700">{feature}</td>
            <td className="p-6">
                <StatusIcon status={manual} />
            </td>
            <td className="p-6">
                <StatusIcon status={widget} />
            </td>
            <td className="p-6 bg-blue-50/10 border-l border-blue-50">
                <StatusIcon status={accessify} />
            </td>
        </tr>
    )
}

function StatusIcon({ status }: { status: 'check' | 'cross' | 'warning' }) {
    if (status === 'check') {
        return <div className="flex justify-start"><div className="bg-green-100 p-1 rounded-full"><Check className="w-5 h-5 text-green-600" /></div></div>;
    }
    if (status === 'cross') {
        return <div className="flex justify-start"><div className="bg-red-100 p-1 rounded-full"><X className="w-5 h-5 text-red-600" /></div></div>;
    }
    if (status === 'warning') {
        return <div className="flex justify-start"><div className="bg-amber-100 p-1 rounded-full"><AlertTriangle className="w-5 h-5 text-amber-600" /></div></div>;
    }
    return null;
}
