'use client';

import { AlertOctagon, AlertTriangle, Info, CheckCircle } from 'lucide-react';

interface ProjectSummaryCardsProps {
    latestScan: any | null;
}

export function ProjectSummaryCards({ latestScan }: ProjectSummaryCardsProps) {
    if (!latestScan || !latestScan.reportJson) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {['Critical', 'Serious', 'Moderate', 'Minor'].map((level) => (
                    <div key={level} className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center opacity-60 border border-black/5 shadow-sm">
                        <span className="text-3xl font-bold text-muted-foreground/30 mb-2">--</span>
                        <span className="text-sm text-muted-foreground/50 uppercase tracking-wider font-medium">{level} Issues</span>
                    </div>
                ))}
            </div>
        );
    }

    const report = latestScan.reportJson;
    let violations = report.violations || [];

    if (report.pages && Array.isArray(report.pages)) {
        violations = report.pages.flatMap((p: any) => p.violations || []);
    }

    if (!violations || violations.length === 0) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {['Critical', 'Serious', 'Moderate', 'Minor'].map((level) => (
                    <div key={level} className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center opacity-70">
                        <span className="text-3xl font-bold text-muted-foreground/40 mb-2">--</span>
                        <span className="text-sm text-muted-foreground/60 uppercase tracking-wider font-medium">{level} Issues</span>
                    </div>
                ))}
            </div>
        );
    }

    const counts = {
        critical: violations.filter((v: any) => v.impact === 'critical').reduce((sum: number, v: any) => sum + (v.nodes?.length || 0), 0),
        serious: violations.filter((v: any) => v.impact === 'serious').reduce((sum: number, v: any) => sum + (v.nodes?.length || 0), 0),
        moderate: violations.filter((v: any) => v.impact === 'moderate').reduce((sum: number, v: any) => sum + (v.nodes?.length || 0), 0),
        minor: violations.filter((v: any) => v.impact === 'minor').reduce((sum: number, v: any) => sum + (v.nodes?.length || 0), 0),
    };

    const cards = [
        {
            label: 'Critical',
            count: counts.critical,
            color: 'text-red-500',
            bgColor: 'bg-red-500/10',
            borderColor: 'border-red-500/20',
            icon: AlertOctagon,
        },
        {
            label: 'Serious',
            count: counts.serious,
            color: 'text-orange-500',
            bgColor: 'bg-orange-500/10',
            borderColor: 'border-orange-500/20',
            icon: AlertTriangle,
        },
        {
            label: 'Moderate',
            count: counts.moderate,
            color: 'text-yellow-500',
            bgColor: 'bg-yellow-500/10',
            borderColor: 'border-yellow-500/20',
            icon: Info,
        },
        {
            label: 'Minor',
            count: counts.minor,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10',
            borderColor: 'border-blue-500/20',
            icon: CheckCircle,
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`glass-card rounded-2xl p-6 flex flex-col relative overflow-hidden transition-all hover:scale-[1.02] group border border-black/5 shadow-sm hover:shadow-md`}
                >
                    <div className={`absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity ${card.color}`}>
                        <card.icon className="w-24 h-24" />
                    </div>

                    <div className="flex items-center gap-3 mb-4 relative z-10">
                        <div className={`p-2.5 rounded-xl ${card.bgColor} backdrop-blur-sm`}>
                            <card.icon className={`w-5 h-5 ${card.color}`} />
                        </div>
                        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                            {card.label}
                        </span>
                    </div>

                    <div className="mt-auto relative z-10">
                        <span className={`text-4xl font-bold tracking-tight ${card.color}`}>
                            {card.count}
                        </span>
                        <p className="text-xs text-muted-foreground/80 mt-1 font-medium">
                            Issues Found
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
