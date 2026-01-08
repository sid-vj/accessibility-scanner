'use client';

import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Zap, CheckCircle, AlertTriangle, ExternalLink, ArrowRight, ChevronDown, ChevronUp, Eye, EyeOff, Ear, Hand, Brain, User } from 'lucide-react';
import { getUniqueStandards } from '@/lib/standards-map';
import { getIssueDetails } from '@/lib/accessibility-data';
import { AccessibilityEducation } from './AccessibilityEducation';

interface FixChange {
    instanceIndex: number;
    explanation: string;
    originalCode: string;
    suggestedCode: string;
}

interface FixResponse {
    changes: FixChange[];
    generalExplanation: {
        issueDescription: string;
        disabilityImpact: string;
        whyItMatters: string;
        affectedGroups: string[];
    };
}

interface Violation {
    id: string;
    impact: 'critical' | 'serious' | 'moderate' | 'minor';
    help: string;
    helpUrl: string;
    nodes: { html: string; target: string[] }[];
    tags?: string[];
    fix?: FixResponse;
}

interface FixSuggestionModalProps {
    isOpen: boolean;
    onClose: () => void;
    violations: Violation[];
    pageUrl?: string;
}

const DisabilityIcon = ({ group }: { group: string }) => {
    const iconClass = "w-5 h-5";
    switch (group.toLowerCase()) {
        case 'visual': return <EyeOff className={iconClass} />;
        case 'auditory': return <Ear className={iconClass} />;
        case 'motor': return <Hand className={iconClass} />;
        case 'cognitive': return <Brain className={iconClass} />;
        default: return <User className={iconClass} />;
    }
};

export function FixSuggestionModal({ isOpen, onClose, violations, pageUrl }: FixSuggestionModalProps) {
    const [fixes, setFixes] = useState<Violation[]>([]);
    const [loadingFix, setLoadingFix] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const [showAllInstances, setShowAllInstances] = useState(false);

    // Initialize state when modal opens
    useEffect(() => {
        if (isOpen && violations.length > 0) {
            setFixes(violations);
            setCurrentSlide(0);
            setError(null);
            setShowAllInstances(false);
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
            body: JSON.stringify({
                violations: [currentViolation],
                pageUrl: pageUrl
            }),
        })
            .then((res) => {
                if (res.status === 403) {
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
        setShowAllInstances(false);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + fixes.length) % fixes.length);
        setShowAllInstances(false);
    };

    const handleCopy = async (code: string, index: number) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 2000);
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

    // Helper to get matching fix for a node index
    const getFixForNode = (nodeIndex: number) => {
        if (!currentFix.fix?.changes) return null;
        // Try to match by instanceIndex (1-based from prompt)
        return currentFix.fix.changes.find(c => c.instanceIndex === nodeIndex + 1);
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white border border-black/5 rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 ring-1 ring-black/5">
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
                        <div className="space-y-8">
                            {/* Violation Summary Header */}
                            <div className="bg-white border border-black/5 rounded-xl p-6 shadow-sm">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${getImpactColor(currentFix.impact)} uppercase tracking-wider`}>
                                        {currentFix.impact}
                                    </span>
                                    <span className="text-muted-foreground font-mono text-sm">{currentFix.id}</span>
                                    <div className="flex flex-wrap gap-2">
                                        {getUniqueStandards(currentFix.tags || []).map(std => (
                                            <span key={std} className="px-2 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground border border-black/5">
                                                {std}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <h3 className="text-2xl font-bold text-foreground mb-2">{currentFix.help}</h3>
                                <p className="text-muted-foreground text-sm">
                                    This element fails WCAG 2.1 AA standards. <a href={currentFix.helpUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">View Documentation <ExternalLink className="w-3 h-3" /></a>
                                </p>
                            </div>

                            {/* Educational Content (Before Fix Generation) */}
                            {!currentFix.fix && (
                                <AccessibilityEducation details={getIssueDetails(currentFix.id)} />
                            )}

                            {/* Fix Area */}
                            <div className="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
                                {!currentFix.fix ? (
                                    <div className="p-12 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-4">
                                            <div className="bg-blue-50 p-4 rounded-full">
                                                <Zap className="w-8 h-8 text-blue-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-foreground text-lg">Generate AI Fixes</h3>
                                                <p className="text-sm text-muted-foreground max-w-md mt-1 mx-auto">
                                                    Use {currentFix.nodes.length} AI {currentFix.nodes.length === 1 ? 'Credit' : 'Credits'} to analyze all {currentFix.nodes.length} instances of this violation and generate precise code solutions.
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => generateFix()}
                                                disabled={loadingFix}
                                                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg mt-4"
                                            >
                                                {loadingFix ? (
                                                    <>
                                                        <Zap className="w-4 h-4 animate-pulse" />
                                                        Generating...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Zap className="w-4 h-4" />
                                                        Generate Fixes ({currentFix.nodes.length} {currentFix.nodes.length === 1 ? 'Credit' : 'Credits'})
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-black/5">
                                        {/* General Explanation - Interactive Style */}
                                        <div className="p-6 bg-gradient-to-r from-blue-50/50 to-white">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                {/* Column 1: The Issue */}
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm uppercase tracking-wide">
                                                        <AlertTriangle className="w-4 h-4" /> The Issue
                                                    </div>
                                                    <p className="text-sm text-gray-700 font-medium leading-relaxed">
                                                        {currentFix.fix.generalExplanation.issueDescription}
                                                    </p>
                                                </div>

                                                {/* Column 2: Impact */}
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm uppercase tracking-wide">
                                                        <User className="w-4 h-4" /> Impact
                                                    </div>
                                                    <p className="text-sm text-gray-600 leading-relaxed italic">
                                                        "{currentFix.fix.generalExplanation.disabilityImpact}"
                                                    </p>
                                                    <div className="flex gap-2 mt-2">
                                                        {currentFix.fix.generalExplanation.affectedGroups?.map((group, idx) => (
                                                            <div key={idx} className="flex items-center gap-1 text-xs px-2 py-1 bg-white border border-gray-100 rounded-full shadow-sm text-gray-500" title={`${group} Impairment`}>
                                                                <DisabilityIcon group={group} />
                                                                {group}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Column 3: Importance */}
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm uppercase tracking-wide">
                                                        <CheckCircle className="w-4 h-4" /> Why it Matters
                                                    </div>
                                                    <p className="text-sm text-gray-600 leading-relaxed">
                                                        {currentFix.fix.generalExplanation.whyItMatters}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Instance List */}
                                        <div className="divide-y divide-black/5">
                                            {currentFix.nodes.map((node, index) => {
                                                // If not showing all instances, hide those after index 4 (5th item)
                                                if (!showAllInstances && index >= 5) return null;

                                                const fix = getFixForNode(index);

                                                return (
                                                    <div key={index} className="p-6">
                                                        <div className="flex items-center justify-between mb-4">
                                                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider bg-muted/50 px-2 py-1 rounded">
                                                                Instance {index + 1}
                                                            </span>
                                                            {fix && (
                                                                <span className="text-xs text-muted-foreground italic truncate max-w-md text-right ml-4">
                                                                    {fix.explanation}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {fix ? (
                                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                                                {/* Before */}
                                                                <div className="space-y-2">
                                                                    <div className="flex justify-between items-center">
                                                                        <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">BEFORE</span>
                                                                    </div>
                                                                    <div className="bg-red-50/50 border border-red-100 rounded-lg p-3 overflow-x-auto h-full max-h-[300px]">
                                                                        <code className="text-red-700 font-mono text-xs whitespace-pre-wrap block">
                                                                            {/* Prefer the original code from AI if available as it matches what AI saw */}
                                                                            {fix.originalCode || node.html}
                                                                        </code>
                                                                    </div>
                                                                </div>

                                                                {/* After */}
                                                                <div className="space-y-2">
                                                                    <div className="flex justify-between items-center">
                                                                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">AFTER</span>
                                                                        <button
                                                                            onClick={() => handleCopy(fix.suggestedCode, index)}
                                                                            className={`text-xs px-2 py-0.5 rounded transition-colors ${copiedIndex === index
                                                                                ? 'bg-emerald-600 text-white'
                                                                                : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                                                }`}
                                                                        >
                                                                            {copiedIndex === index ? 'Copied!' : 'Copy Fix'}
                                                                        </button>
                                                                    </div>
                                                                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-3 overflow-x-auto h-full max-h-[300px]">
                                                                        <code className="text-emerald-700 font-mono text-xs whitespace-pre-wrap block">
                                                                            {fix.suggestedCode}
                                                                        </code>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="text-center py-4 bg-muted/10 rounded-lg border border-dashed border-muted-foreground/20">
                                                                <p className="text-sm text-muted-foreground">Fix not generated for this instance.</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Show More / Less Button */}
                                        {currentFix.nodes.length > 5 && (
                                            <div className="p-2 bg-muted/5 flex justify-center">
                                                <button
                                                    onClick={() => setShowAllInstances(!showAllInstances)}
                                                    className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 py-2 px-4 rounded-lg hover:bg-primary/5 transition-colors"
                                                >
                                                    {showAllInstances ? (
                                                        <>
                                                            Show Less <ChevronUp className="w-4 h-4" />
                                                        </>
                                                    ) : (
                                                        <>
                                                            Show {currentFix.nodes.length - 5} More Instances <ChevronDown className="w-4 h-4" />
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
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
                            Issue type <span className="text-foreground">{currentSlide + 1}</span> of <span className="text-foreground">{fixes.length}</span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={prevSlide}
                                className="px-4 py-2 bg-white border border-black/5 hover:bg-gray-50 text-foreground rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50 text-sm font-medium shadow-sm"
                            >
                                <ChevronLeft className="w-4 h-4" /> Previous Issue Type
                            </button>
                            <button
                                onClick={nextSlide}
                                className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-colors flex items-center gap-2 text-sm font-medium shadow-lg hover:shadow-primary/25"
                            >
                                Next Issue Type <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
