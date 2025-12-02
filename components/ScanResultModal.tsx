'use client';

import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { ScanErrorDetails } from './ScanErrorDetails';

interface ScanResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    scanResult: any;
}

export function ScanResultModal({ isOpen, onClose, scanResult }: ScanResultModalProps) {
    if (!isOpen || !scanResult) return null;

    const report = scanResult.reportJson;
    let violations = report?.violations || [];

    // Handle multi-page reports
    if (report?.pages && Array.isArray(report.pages)) {
        violations = report.pages.flatMap((p: any) => p.violations || []);
    }

    const score = scanResult.score;

    const getScoreColor = (score: number | null) => {
        if (score === null) return 'text-gray-400';
        if (score >= 80) return 'text-emerald-400';
        if (score >= 60) return 'text-amber-400';
        return 'text-red-400';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900/50">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-gray-800 border border-gray-700`}>
                            <span className={`text-2xl font-bold ${getScoreColor(score)}`}>
                                {score !== null ? score : '--'}
                            </span>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Scan Results</h2>
                            <div className="flex flex-col">
                                <p className="text-sm text-gray-400">
                                    {scanResult.repoName || scanResult.targetUrl || 'Unknown Target'}
                                </p>
                                {scanResult.customId && (
                                    <p className="text-xs text-gray-500 font-mono mt-1">
                                        ID: {scanResult.customId}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto bg-gray-950">
                    <ScanErrorDetails violations={violations} />
                </div>
            </div>
        </div>
    );
}
