'use client';

import { useScanPoller } from '@/lib/hooks/useScanPoller';
import { useEffect, useState } from 'react';

interface ScanProgressCardProps {
    scanId: string;
    onComplete?: () => void;
}

export function ScanProgressCard({ scanId, onComplete }: ScanProgressCardProps) {
    const { scanData, isPolling, error } = useScanPoller(scanId);
    const [show, setShow] = useState(true);

    useEffect(() => {
        // Auto-hide card 3 seconds after completion
        if (scanData?.status === 'Completed' || scanData?.status === 'Failed') {
            const timeout = setTimeout(() => {
                setShow(false);
                onComplete?.();
            }, 3000);
            return () => clearTimeout(timeout);
        }
    }, [scanData?.status, onComplete]);

    if (!show || !scanData) return null;

    const isComplete = scanData.status === 'Completed';
    const isFailed = scanData.status === 'Failed';
    const isQueued = scanData.status === 'Queued';

    return (
        <div className={`glass-card border rounded-xl p-6 transition-all duration-300 ${isComplete ? 'border-emerald-500/50 shadow-emerald-500/10' :
            isFailed ? 'border-red-500/50 shadow-red-500/10' :
                'border-primary/50 shadow-primary/10'
            }`}>
            <div className="flex items-start gap-4">
                {/* Animated Icon */}
                <div className="flex-shrink-0">
                    {isQueued && (
                        <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center animate-pulse">
                            <svg className="w-6 h-6 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                    )}
                    {isComplete && (
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border-2 border-emerald-500 flex items-center justify-center">
                            <svg className="w-6 h-6 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                    )}
                    {isFailed && (
                        <div className="w-12 h-12 rounded-full bg-red-500/10 border-2 border-red-500 flex items-center justify-center">
                            <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-foreground">
                            {isQueued && 'Scanning in progress...'}
                            {isComplete && 'Scan completed!'}
                            {isFailed && 'Scan failed'}
                        </h3>
                        {isComplete && scanData.score !== null && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Score:</span>
                                <span className={`text-2xl font-bold ${scanData.score >= 80 ? 'text-emerald-600' :
                                    scanData.score >= 60 ? 'text-amber-500' :
                                        'text-red-600'
                                    }`}>
                                    {scanData.score}
                                </span>
                            </div>
                        )}
                    </div>

                    <p className="text-sm text-muted-foreground truncate">
                        {scanData.targetUrl || 'Unknown URL'}
                    </p>

                    {isComplete && scanData.failedComponents.length > 0 && (
                        <div className="mt-3 text-sm">
                            <span className="text-muted-foreground">
                                {scanData.failedComponents.length} accessibility {scanData.failedComponents.length === 1 ? 'issue' : 'issues'} found
                            </span>
                        </div>
                    )}

                    {error && (
                        <p className="mt-2 text-sm text-red-600">{error}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
