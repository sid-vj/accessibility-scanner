import { Zap, Scan, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { getPlanLimits, isAdminEmail } from "@/lib/plans";

interface UsageOverviewProps {
    planName: string;
    scanCount: number;
    fixCount: number;
    userEmail?: string;
}

export function UsageOverview({ planName, scanCount, fixCount, userEmail }: UsageOverviewProps) {
    const limits = getPlanLimits(planName, userEmail);
    const isFree = planName === 'Free';
    const isAdmin = isAdminEmail(userEmail);
    const isUnlimited = limits.maxScans === Infinity;

    // Calculate percentages, capped at 100 (no progress bar for unlimited)
    const scanPercentage = isUnlimited ? 0 : Math.min((scanCount / limits.maxScans) * 100, 100);
    const fixPercentage = isUnlimited ? 0 : Math.min((fixCount / limits.maxFixes) * 100, 100);

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Plan Usage</h2>
                    <p className="text-sm text-slate-500">
                        Current Plan: <span className="font-medium text-blue-600">{isAdmin ? 'Admin (Unlimited)' : planName}</span>
                    </p>
                </div>
                {(isFree || scanPercentage > 80 || fixPercentage > 80) && (
                    <Link
                        href={process.env.NEXT_PUBLIC_CLERK_PAYMENT_LINK_PRO || '/pricing'}
                        target={process.env.NEXT_PUBLIC_CLERK_PAYMENT_LINK_PRO ? "_blank" : undefined}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg hover:bg-blue-100 transition-colors"
                    >
                        Upgrade Plan <ArrowUpRight className="w-3 h-3" />
                    </Link>
                )}
            </div>

            <div className="space-y-6">
                {/* Scans */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Scan className="w-4 h-4 text-slate-400" />
                            <span className="text-sm font-medium text-slate-700">Scans Run</span>
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                            {scanCount} / {isUnlimited ? 'Unlimited' : limits.maxScans}
                        </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${scanPercentage > 90 ? 'bg-amber-500' : 'bg-blue-600'
                                }`}
                            style={{ width: `${scanPercentage}%` }}
                        />
                    </div>
                </div>

                {/* AI Fixes */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-slate-400" />
                            <span className="text-sm font-medium text-slate-700">AI Fixes Generated</span>
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                            {fixCount} / {isUnlimited ? 'Unlimited' : limits.maxFixes}
                        </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${fixPercentage > 90 ? 'bg-amber-500' : 'bg-blue-600'
                                }`}
                            style={{ width: `${fixPercentage}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-50">
                <p className="text-xs text-slate-400 text-center">
                    Usage resets at the start of your billing cycle.
                </p>
            </div>
        </div>
    );
}
