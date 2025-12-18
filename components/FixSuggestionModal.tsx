'use client';

import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Zap, CheckCircle, AlertTriangle, Info, ExternalLink, ArrowRight } from 'lucide-react';
import { getUniqueStandards } from '@/lib/standards-map';
import { UsageGate } from '@/components/UsageGate';

interface Violation {
    id: string;
    impact: 'critical' | 'serious' | 'moderate' | 'minor';
    help: string;
    helpUrl: string;
    nodes: { html: string; target: string[] }[];
    tags?: string[];
    fix?: {
        explanation: string;
        suggestedCode: string;
    };
}

interface FixSuggestionModalProps {
    isOpen: boolean;
    onClose: () => void;
    violations: Violation[];
}

export function FixSuggestionModal({ isOpen, onClose, violations }: FixSuggestionModalProps) {
    const [fixes, setFixes] = useState<Violation[]>([]);
    const [loadingFix, setLoadingFix] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [copied, setCopied] = useState(false);

    const [showUsageGate, setShowUsageGate] = useState(false);

    // Initialize state when modal opens
    useEffect(() => {
        if (isOpen && violations.length > 0) {
            setFixes(violations);
            setCurrentSlide(0);
            setError(null);
            setShowUsageGate(false);
        }
    }, [isOpen, violations]);

    const generateFix = () => {
        const currentViolation = fixes[currentSlide];
        if (currentViolation.fix || loadingFix) return;

        setLoadingFix(true);
        setError(null);

        fetch('/api/generate-fix', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ violations: [currentViolation] }),
        })
            .then((res) => {
                if (res.status === 403) {
                    setShowUsageGate(true);
                    throw new Error('LIMIT_REACHED');
                }
                return res.json();
            })
            .then((data) => {
                if (data.error) {
                    console.error('API Error:', data.error);
                    setError(data.error);
                } else if (data.fixes && data.fixes.length > 0) {
                    setFixes((prev) => {
                        const newFixes = [...prev];
                        newFixes[currentSlide] = data.fixes[0];
                        return newFixes;
                    });
                }
            })
            .catch((err) => {
                if (err.message !== 'LIMIT_REACHED') {
                    console.error('Error fetching fix:', err);
                    setError('Failed to generate fix. Please try again.');
                }
            })
            .finally(() => {
                setLoadingFix(false);
            });
    };

    if (!isOpen) return null;

    const currentFix = fixes[currentSlide];

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % fixes.length);
        setCopied(false);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + fixes.length) % fixes.length);
        setCopied(false);
    };

    const handleCopy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const getImpactColor = (impact: string) => {
        switch (impact) {
            case 'critical': return 'text-red-700 border-red-200 bg-red-50';
            case 'serious': return 'text-orange-700 border-orange-200 bg-orange-50';
            case 'moderate': return 'text-yellow-700 border-yellow-200 bg-yellow-50';
            default: return 'text-blue-700 border-blue-200 bg-blue-50';
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white border border-black/5 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 ring-1 ring-black/5">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-black/5 bg-white/50 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl">
                            <Zap className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-foreground">AI Accessibility Fixes</h2>
                            <p className="text-sm text-muted-foreground">Powered by Gemini 2.5 Flash</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-muted/10">
                    {error ? (
                        <div className="flex flex-col items-center justify-center h-full space-y-4 min-h-[400px]">
                            <AlertTriangle className="w-12 h-12 text-red-500" />
                            <p className="text-red-600 text-center max-w-md font-medium">{error}</p>
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-white border border-black/5 hover:bg-gray-50 text-foreground rounded-xl transition-colors shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    ) : fixes.length > 0 && currentFix ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
                            {/* Left Column: Problem Description */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${getImpactColor(currentFix.impact)} uppercase tracking-wider`}>
                                        {currentFix.impact}
                                    </span>
                                    <span className="text-muted-foreground font-mono text-sm">{currentFix.id}</span>
                                </div>

                                <div className="flex flex-wrap gap-2 mb-4">
                                    {getUniqueStandards(currentFix.tags || []).map(std => (
                                        <span key={std} className="px-2 py-0.5 rounded text-xs font-medium bg-white text-muted-foreground border border-black/5 shadow-sm">
                                            {std}
                                        </span>
                                    ))}
                                </div>

                                <div>
                                    <h3 className="text-2xl font-bold text-foreground mb-2 leading-tight">
                                        {currentFix.help}
                                    </h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        This element fails WCAG 2.1 AA standards. Fixing this improves accessibility for users relying on screen readers and keyboard navigation.
                                    </p>
                                </div>

                                <div className="bg-white border border-black/5 rounded-xl p-5 space-y-4 shadow-sm">
                                    <div>
                                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">What's Wrong</h4>
                                        <p className="text-foreground text-sm">{currentFix.help}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Where to Change</h4>
                                        <div className="bg-muted/50 rounded-lg p-3 font-mono text-xs text-foreground break-all border border-black/5">
                                            {currentFix.nodes[0]?.target?.join(' > ') || 'Element location unavailable'}
                                        </div>
                                    </div>

                                    <a
                                        href={currentFix.helpUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                                    >
                                        View Documentation <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </div>

                            {/* Right Column: Fix/Remediation */}
                            <div className="space-y-6">
                                <div className="bg-white border border-black/5 rounded-xl overflow-hidden h-full flex flex-col shadow-sm">
                                    <div className="px-4 py-3 border-b border-black/5 bg-muted/20 flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        <h3 className="text-sm font-semibold text-foreground">AI Suggested Fix</h3>
                                    </div>

                                    <div className="p-5 flex-1 relative">
                                        {loadingFix && !currentFix.fix ? (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-white/80 backdrop-blur-sm z-10">
                                                <Zap className="w-8 h-8 text-primary animate-pulse" />
                                                <p className="text-sm text-muted-foreground animate-pulse">Generating fix...</p>
                                            </div>
                                        ) : null}

                                        {currentFix.fix ? (
                                            <div className="space-y-6">
                                                <div className="space-y-2">
                                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step-by-Step Instructions</h4>
                                                    <ol className="text-sm text-foreground space-y-1 list-decimal list-inside marker:text-muted-foreground">
                                                        <li>Locate the failing element in your codebase.</li>
                                                        <li>Review the suggested code changes below.</li>
                                                        <li>Apply the fix and verify color contrast/semantics.</li>
                                                    </ol>
                                                </div>

                                                <div className="space-y-4">
                                                    <div>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="text-xs font-semibold text-red-500 uppercase tracking-wider">Before (Current Code)</span>
                                                        </div>
                                                        <div className="bg-red-50 border border-red-100 rounded-lg p-4 overflow-x-auto">
                                                            <code className="text-red-700 font-mono text-xs whitespace-pre-wrap block">
                                                                {currentFix.nodes[0]?.html}
                                                            </code>
                                                        </div>
                                                    </div>

                                                    <div className="flex justify-center">
                                                        <ArrowRight className="w-5 h-5 text-muted-foreground rotate-90 lg:rotate-0" />
                                                    </div>

                                                    <div>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">After (Fixed Code)</span>
                                                        </div>
                                                        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 overflow-x-auto relative group">
                                                            <code className="text-emerald-700 font-mono text-xs whitespace-pre-wrap block">
                                                                {currentFix.fix?.suggestedCode}
                                                            </code>
                                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => handleCopy(currentFix.fix?.suggestedCode || '')}
                                                                    className={`p-1.5 rounded text-xs font-medium transition-all ${copied
                                                                        ? 'bg-emerald-600 text-white'
                                                                        : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700'
                                                                        }`}
                                                                >
                                                                    {copied ? '✓ Copied!' : 'Copy'}
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <p className="mt-2 text-xs text-muted-foreground italic">
                                                            {currentFix.fix?.explanation}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center h-full space-y-4 p-8 text-center">
                                                <div className="bg-blue-50 p-4 rounded-full">
                                                    <Zap className="w-8 h-8 text-blue-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-foreground">Generate AI Fix</h3>
                                                    <p className="text-sm text-muted-foreground max-w-xs mt-1">
                                                        Use 1 AI Credit to analyze this violation and generate a code solution.
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => generateFix()}
                                                    disabled={loadingFix}
                                                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                                                >
                                                    {loadingFix ? (
                                                        <>
                                                            <Zap className="w-4 h-4 animate-pulse" />
                                                            Generating...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Zap className="w-4 h-4" />
                                                            Generate Fix (1 Credit)
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground py-12">
                            No violations to display.
                        </div>
                    )}
                </div>

                {/* Footer / Navigation */}
                {!error && fixes.length > 0 && (
                    <div className="p-4 border-t border-black/5 bg-white/50 backdrop-blur-sm flex items-center justify-between">
                        <div className="text-sm font-medium text-muted-foreground">
                            Issue <span className="text-foreground">{currentSlide + 1}</span> of <span className="text-foreground">{fixes.length}</span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={prevSlide}
                                className="px-4 py-2 bg-white border border-black/5 hover:bg-gray-50 text-foreground rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50 text-sm font-medium shadow-sm"
                            >
                                <ChevronLeft className="w-4 h-4" /> Previous Issue
                            </button>
                            <button
                                onClick={nextSlide}
                                className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-colors flex items-center gap-2 text-sm font-medium shadow-lg hover:shadow-primary/25"
                            >
                                Next Issue <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
