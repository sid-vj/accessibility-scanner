'use client';

import { useScanPoller } from '@/lib/hooks/useScanPoller';
import { useEffect, useState } from 'react';
import { Check, Loader2, Circle, Globe, ExternalLink } from 'lucide-react';

interface ScanProgressCardProps {
    scanId: string;
    targetUrl?: string;
    onComplete?: () => void;
}

const SCAN_STEPS = [
    { id: 'loading', label: 'Loading page', description: 'Fetching content & structure' },
    { id: 'analyzing', label: 'Analyzing accessibility', description: 'Running WCAG compliance checks' },
    { id: 'checking', label: 'Checking standards', description: 'Validating against selected standards' },
    { id: 'generating', label: 'Generating report', description: 'Compiling results & suggestions' },
];

export function ScanProgressCard({ scanId, targetUrl, onComplete }: ScanProgressCardProps) {
    const { scanData, isPolling, error } = useScanPoller(scanId);
    const [show, setShow] = useState(true);
    const [currentStep, setCurrentStep] = useState(0);
    const [progress, setProgress] = useState(0);

    // Simulate step progression based on time
    useEffect(() => {
        if (!scanData || scanData.status === 'Completed' || scanData.status === 'Failed') return;

        const stepInterval = setInterval(() => {
            setCurrentStep(prev => {
                if (prev < SCAN_STEPS.length - 1) return prev + 1;
                return prev;
            });
        }, 3000);

        const progressInterval = setInterval(() => {
            setProgress(prev => {
                if (prev < 90) return prev + Math.random() * 5;
                return prev;
            });
        }, 500);

        return () => {
            clearInterval(stepInterval);
            clearInterval(progressInterval);
        };
    }, [scanData]);

    // Complete progress when scan finishes
    useEffect(() => {
        if (scanData?.status === 'Completed') {
            setProgress(100);
            setCurrentStep(SCAN_STEPS.length);
        }
    }, [scanData?.status]);

    // Auto-hide card 2 seconds after completion
    useEffect(() => {
        if (scanData?.status === 'Completed' || scanData?.status === 'Failed') {
            const timeout = setTimeout(() => {
                setShow(false);
                onComplete?.();
            }, 2000);
            return () => clearTimeout(timeout);
        }
    }, [scanData?.status, onComplete]);

    if (!show) return null;

    const isComplete = scanData?.status === 'Completed';
    const isFailed = scanData?.status === 'Failed';
    const displayUrl = targetUrl || scanData?.targetUrl || '';

    return (
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl overflow-hidden border border-gray-200/60 shadow-lg">
            {/* Header with URL */}
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-200/60">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-400"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                            <div className="w-3 h-3 rounded-full bg-green-400"></div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-800 font-medium">
                                Scanning {displayUrl ? new URL(displayUrl).hostname : 'website'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {displayUrl && (
                            <a
                                href={displayUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <ExternalLink className="w-4 h-4" />
                            </a>
                        )}
                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                            {!isComplete && !isFailed && (
                                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                            )}
                            <span className="font-medium text-gray-700">{Math.round(progress)}%</span>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Steps Section */}
            <div className="p-6">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-5">Scan Progress</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {SCAN_STEPS.map((step, index) => {
                        const isStepComplete = index < currentStep || isComplete;
                        const isCurrentStep = index === currentStep && !isComplete && !isFailed;

                        return (
                            <div
                                key={step.id}
                                className={`
                                    flex items-start gap-3 p-4 rounded-xl transition-all duration-300
                                    ${isStepComplete ? 'bg-green-50/80 border border-green-200/60' :
                                        isCurrentStep ? 'bg-blue-50/80 border border-blue-200/60' :
                                            'bg-gray-50/50 border border-gray-200/40'}
                                `}
                            >
                                <div className="flex-shrink-0 mt-0.5">
                                    {isStepComplete ? (
                                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shadow-sm">
                                            <Check className="w-3.5 h-3.5 text-white" />
                                        </div>
                                    ) : isCurrentStep ? (
                                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center shadow-sm">
                                            <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                                        </div>
                                    ) : (
                                        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                                            <Circle className="w-3.5 h-3.5 text-gray-400" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`font-medium text-sm ${isStepComplete ? 'text-green-700' :
                                            isCurrentStep ? 'text-blue-700' :
                                                'text-gray-500'
                                        }`}>
                                        {step.label}
                                    </p>
                                    <p className={`text-xs mt-0.5 ${isStepComplete ? 'text-green-600/70' :
                                            isCurrentStep ? 'text-blue-600/70' :
                                                'text-gray-400'
                                        }`}>
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Info Footer */}
                <p className="text-xs text-gray-400 mt-5 text-center">
                    We don't modify your live site. This safe, read-only scan prepares an isolated analysis.
                </p>
            </div>

            {/* Error Display */}
            {error && (
                <div className="px-6 py-4 bg-red-50 border-t border-red-200/60">
                    <p className="text-sm text-red-600">{error}</p>
                </div>
            )}
        </div>
    );
}
