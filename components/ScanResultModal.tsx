'use client';

import { useState, useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info, Wand2 } from 'lucide-react';
import { ScanErrorDetails } from './ScanErrorDetails';
import { FixSuggestionModal } from './FixSuggestionModal';
import { PDFExportButton } from './PDFExportButton';
import { cn } from "@/lib/utils";

interface ScanResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    scanResult: any;
}

export function ScanResultModal({ isOpen, onClose, scanResult }: ScanResultModalProps) {
    const [isFixModalOpen, setIsFixModalOpen] = useState(false);

    // Auto-open fix modal when scan completes with violations
    useEffect(() => {
        if (isOpen && scanResult) {
            const report = scanResult.reportJson;
            let violations = report?.violations || [];
            if (report?.pages && Array.isArray(report.pages)) {
                violations = report.pages.flatMap((p: any) => p.violations || []);
            }

            if (violations.length > 0) {
                setIsFixModalOpen(true);
            }
        }
    }, [isOpen, scanResult]);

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
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-amber-600';
        return 'text-red-600';
    };

    const getScoreBg = (score: number | null) => {
        if (score === null) return 'bg-gray-100 border-gray-200';
        if (score >= 80) return 'bg-green-50 border-green-200';
        if (score >= 60) return 'bg-amber-50 border-amber-200';
        return 'bg-red-50 border-red-200';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="glass-card w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white/50 backdrop-blur-sm">
                    <div className="flex items-center gap-4">
                        <div className={cn("p-3 rounded-xl border", getScoreBg(score))}>
                            <span className={cn("text-2xl font-bold", getScoreColor(score))}>
                                {score !== null ? score : '--'}
                            </span>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-[#1D1D1F]">Scan Results</h2>
                            <div className="flex flex-col">
                                <p className="text-sm text-gray-500">
                                    {scanResult.repoName || scanResult.targetUrl || 'Unknown Target'}
                                </p>
                                {scanResult.customId && (
                                    <p className="text-xs text-gray-400 font-mono mt-1">
                                        ID: {scanResult.customId}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                    <PDFExportButton scanResult={scanResult} />
                    <button
                        onClick={() => setIsFixModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-all shadow-sm hover:shadow-md text-sm font-semibold active:scale-[0.98]"
                    >
                        <Wand2 className="w-4 h-4" />
                        Generate AI Fixes
                    </button>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto bg-white">
                    <ScanErrorDetails violations={violations} />
                </div>
            </div>

            <FixSuggestionModal
                isOpen={isFixModalOpen}
                onClose={() => setIsFixModalOpen(false)}
                violations={violations}
            />
        </div >
    );
}
