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
                    <div key={level} className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex flex-col items-center justify-center text-center opacity-50">
                        <span className="text-3xl font-bold text-gray-600 mb-2">--</span>
                        <span className="text-sm text-gray-500 uppercase tracking-wider font-medium">{level} Issues</span>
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
                    <div key={level} className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex flex-col items-center justify-center text-center opacity-50">
                        <span className="text-3xl font-bold text-gray-600 mb-2">--</span>
                        <span className="text-sm text-gray-500 uppercase tracking-wider font-medium">{level} Issues</span>
                    </div>
                ))}
            </div>
        );
    }

    const counts = {
        critical: violations.filter((v: any) => v.impact === 'critical').length,
        serious: violations.filter((v: any) => v.impact === 'serious').length,
        moderate: violations.filter((v: any) => v.impact === 'moderate').length,
        minor: violations.filter((v: any) => v.impact === 'minor').length,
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
                    className={`bg-gray-900 border ${card.borderColor} rounded-xl p-6 flex flex-col relative overflow-hidden transition-all hover:scale-[1.02]`}
                >
                    <div className={`absolute top-0 right-0 p-4 opacity-10 ${card.color}`}>
                        <card.icon className="w-16 h-16" />
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                        <div className={`p-2 rounded-lg ${card.bgColor}`}>
                            <card.icon className={`w-5 h-5 ${card.color}`} />
                        </div>
                        <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                            {card.label}
                        </span>
                    </div>

                    <div className="mt-auto">
                        <span className={`text-4xl font-bold ${card.color}`}>
                            {card.count}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                            Issues Found
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
