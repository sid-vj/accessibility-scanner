'use client';

import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Zap, CheckCircle, AlertTriangle, Info, ExternalLink, ArrowRight } from 'lucide-react';
import { getUniqueStandards } from '@/lib/standards-map';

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

    // Initialize state when modal opens
    useEffect(() => {
        if (isOpen && violations.length > 0) {
            setFixes(violations);
            setCurrentSlide(0);
            setError(null);
        }
    }, [isOpen, violations]);

    // Fetch fix for current slide if missing
    useEffect(() => {
        if (!isOpen || fixes.length === 0) return;

        const currentViolation = fixes[currentSlide];
        // If we already have a fix or are currently loading one, skip
        if (currentViolation.fix || loadingFix) return;

        setLoadingFix(true);
        setError(null);

        fetch('/api/generate-fix', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ violations: [currentViolation] }),
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.error) {
                    console.error('API Error:', data.error);
                    // Don't set global error, just maybe log it or show partial error
                } else if (data.fixes && data.fixes.length > 0) {
                    setFixes((prev) => {
                        const newFixes = [...prev];
                        newFixes[currentSlide] = data.fixes[0];
                        return newFixes;
                    });
                }
            })
            .catch((err) => {
                console.error('Error fetching fix:', err);
            })
            .finally(() => {
                setLoadingFix(false);
            });
    }, [currentSlide, isOpen, fixes.length]); // Intentionally omitting 'fixes' content to avoid loops, only length check is safe enough or just currentSlide logic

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
            case 'critical': return 'text-red-400 border-red-400/30 bg-red-400/10';
            case 'serious': return 'text-orange-400 border-orange-400/30 bg-orange-400/10';
            case 'moderate': return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
            default: return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <Zap className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">AI Accessibility Fixes</h2>
                            <p className="text-sm text-gray-400">Powered by Gemini 2.5 Flash</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-gray-950">
                    {error ? (
                        <div className="flex flex-col items-center justify-center h-full space-y-4 min-h-[400px]">
                            <AlertTriangle className="w-12 h-12 text-red-400" />
                            <p className="text-red-400 text-center max-w-md">{error}</p>
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    ) : fixes.length > 0 && currentFix ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
                            {/* Left Column: Problem Description */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getImpactColor(currentFix.impact)} uppercase tracking-wider`}>
                                        {currentFix.impact}
                                    </span>
                                    <span className="text-gray-500 font-mono text-sm">{currentFix.id}</span>
                                </div>

                                <div className="flex flex-wrap gap-2 mb-4">
                                    {getUniqueStandards(currentFix.tags || []).map(std => (
                                        <span key={std} className="px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-300 border border-gray-700">
                                            {std}
                                        </span>
                                    ))}
                                </div>

                                <div>
                                    <h3 className="text-2xl font-bold text-white mb-2 leading-tight">
                                        {currentFix.help}
                                    </h3>
                                    <p className="text-gray-400 text-sm leading-relaxed">
                                        This element fails WCAG 2.1 AA standards. Fixing this improves accessibility for users relying on screen readers and keyboard navigation.
                                    </p>
                                </div>

                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-5 space-y-4">
                                    <div>
                                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">What's Wrong</h4>
                                        <p className="text-gray-300 text-sm">{currentFix.help}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Where to Change</h4>
                                        <div className="bg-black/30 rounded-lg p-3 font-mono text-xs text-gray-400 break-all border border-gray-800/50">
                                            {currentFix.nodes[0]?.target?.join(' > ') || 'Element location unavailable'}
                                        </div>
                                    </div>

                                    <a
                                        href={currentFix.helpUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-sky-400 hover:text-sky-300 text-sm font-medium transition-colors"
                                    >
                                        View Documentation <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </div>

                            {/* Right Column: Fix/Remediation */}
                            <div className="space-y-6">
                                <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden h-full flex flex-col">
                                    <div className="px-4 py-3 border-b border-gray-800 bg-gray-800/30 flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                                        <h3 className="text-sm font-semibold text-white">AI Suggested Fix</h3>
                                    </div>

                                    <div className="p-5 flex-1 relative">
                                        {loadingFix && !currentFix.fix ? (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-gray-900/50 backdrop-blur-sm z-10">
                                                <Zap className="w-8 h-8 text-purple-500 animate-pulse" />
                                                <p className="text-sm text-gray-400 animate-pulse">Generating fix...</p>
                                            </div>
                                        ) : null}

                                        {currentFix.fix ? (
                                            <div className="space-y-6">
                                                <div className="space-y-2">
                                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Step-by-Step Instructions</h4>
                                                    <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside marker:text-gray-500">
                                                        <li>Locate the failing element in your codebase.</li>
                                                        <li>Review the suggested code changes below.</li>
                                                        <li>Apply the fix and verify color contrast/semantics.</li>
                                                    </ol>
                                                </div>

                                                <div className="space-y-4">
                                                    <div>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">Before (Current Code)</span>
                                                        </div>
                                                        <div className="bg-red-950/20 border border-red-500/20 rounded-lg p-4 overflow-x-auto">
                                                            <code className="text-red-200 font-mono text-xs whitespace-pre-wrap block">
                                                                {currentFix.nodes[0]?.html}
                                                            </code>
                                                        </div>
                                                    </div>

                                                    <div className="flex justify-center">
                                                        <ArrowRight className="w-5 h-5 text-gray-600 rotate-90 lg:rotate-0" />
                                                    </div>

                                                    <div>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">After (Fixed Code)</span>
                                                        </div>
                                                        <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-lg p-4 overflow-x-auto relative group">
                                                            <code className="text-emerald-200 font-mono text-xs whitespace-pre-wrap block">
                                                                {currentFix.fix?.suggestedCode}
                                                            </code>
                                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => handleCopy(currentFix.fix?.suggestedCode || '')}
                                                                    className={`p-1.5 rounded text-xs font-medium transition-all ${copied
                                                                        ? 'bg-emerald-600 text-white'
                                                                        : 'bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200'
                                                                        }`}
                                                                >
                                                                    {copied ? '✓ Copied!' : 'Copy'}
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <p className="mt-2 text-xs text-gray-400 italic">
                                                            {currentFix.fix?.explanation}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            !loadingFix && (
                                                <div className="text-center text-gray-500 py-10">
                                                    Waiting to generate fix...
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-gray-400 py-12">
                            No violations to display.
                        </div>
                    )}
                </div>

                {/* Footer / Navigation */}
                {!error && fixes.length > 0 && (
                    <div className="p-4 border-t border-gray-800 bg-gray-900/50 flex items-center justify-between">
                        <div className="text-sm font-medium text-gray-400">
                            Issue <span className="text-white">{currentSlide + 1}</span> of <span className="text-white">{fixes.length}</span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={prevSlide}
                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 text-sm font-medium"
                            >
                                <ChevronLeft className="w-4 h-4" /> Previous Issue
                            </button>
                            <button
                                onClick={nextSlide}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-2 text-sm font-medium shadow-lg shadow-purple-900/20"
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
