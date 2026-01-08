'use client';

import { useState, useEffect, useCallback } from 'react';
import { X, AlertTriangle, Wand2, ClipboardCheck, Keyboard, Volume2, Mic, Eye, CheckCircle2, Circle, Save, Loader2, Zap, Bot, AlertCircle, ExternalLink, ChevronRight, ChevronDown, ChevronUp, Globe } from 'lucide-react';
import { cn } from "@/lib/utils";
import { PDFExportButton } from './PDFExportButton';

interface ScanResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    scanResult: any;
}

// Impact color mappings
const impactColors = {
    critical: 'text-red-600 bg-red-50 border-red-200',
    serious: 'text-orange-600 bg-orange-50 border-orange-200',
    moderate: 'text-amber-600 bg-amber-50 border-amber-200',
    minor: 'text-blue-600 bg-blue-50 border-blue-200',
};

const impactBadgeColors = {
    critical: 'bg-red-100 text-red-700 border-red-200',
    serious: 'bg-orange-100 text-orange-700 border-orange-200',
    moderate: 'bg-amber-100 text-amber-700 border-amber-200',
    minor: 'bg-blue-100 text-blue-700 border-blue-200',
};

// Manual Checklist Categories
const CHECKLIST_CATEGORIES = [
    {
        id: 'keyboardNavigation',
        title: 'Keyboard & Focus Navigation',
        icon: <Keyboard className="w-4 h-4" />,
        items: [
            { id: 'tabOrder', label: 'Logical tab order', description: 'Tab order follows visual layout' },
            { id: 'focusVisible', label: 'Focus indicator visible', description: 'Clearly visible on all interactive elements' },
            { id: 'noKeyboardTraps', label: 'No keyboard traps', description: 'Focus never gets stuck in an element' },
            { id: 'skipLinks', label: 'Skip to content links', description: 'Mechanism to bypass repeated blocks exists' },
            { id: 'modalFocusTrap', label: 'Modal focus management', description: 'Focus stays within open modals' },
        ],
    },
    {
        id: 'screenReader',
        title: 'Screen Reader & Semantics',
        icon: <Volume2 className="w-4 h-4" />,
        items: [
            { id: 'pageTitle', label: 'Page title is meaningful', description: 'Describes topic or purpose' },
            { id: 'headingStructure', label: 'Logical heading hierarchy', description: 'H1-H6 follow visual structure' },
            { id: 'formLabels', label: 'Forms have accessible names', description: 'Labels or aria-label present' },
            { id: 'errorAnnouncements', label: 'Errors are announced', description: 'Alert roles or live regions used' },
            { id: 'liveRegions', label: 'Dynamic content announced', description: 'Live regions for updates' },
        ],
    },
    {
        id: 'visual',
        title: 'Visual & Perceptual',
        icon: <Eye className="w-4 h-4" />,
        items: [
            { id: 'colorDependence', label: 'No color-only info', description: 'Information not conveyed by color alone' },
            { id: 'textContrast', label: 'Sufficient text contrast', description: 'Ratio meets 4.5:1 (AA)' },
            { id: 'errorVisuals', label: 'Error states visible', description: 'Errors clearly distinguished visually' },
            { id: 'placeholderLabel', label: 'Placeholders not used as labels', description: 'Real labels present' },
        ],
    },
    {
        id: 'reflow',
        title: 'Reflow & Zoom',
        icon: <Zap className="w-4 h-4" />,
        items: [
            { id: 'zoom200', label: 'Usable at 200% zoom', description: 'No loss of functionality' },
            { id: 'reflow320', label: 'Reflows at 320px', description: 'No horizontal scrolling (except maps/diagrams)' },
        ],
    },
    {
        id: 'motion',
        title: 'Motion & Sensory',
        icon: <Zap className="w-4 h-4" />, // Reusing Zap or use another icon
        items: [
            { id: 'reduceMotion', label: 'Respects reduced motion', description: 'Animations disabled/simplified' },
            { id: 'autoPlay', label: 'Auto-play can be paused', description: 'Controls for moving content' },
        ],
    },
    {
        id: 'forms',
        title: 'Forms & Error Prevention',
        icon: <ClipboardCheck className="w-4 h-4" />,
        items: [
            { id: 'formInstructions', label: 'Instructions provided', description: 'Clear guidance before inputs' },
            { id: 'requiredFields', label: 'Required fields indicated', description: 'Visible and programmatic indicator' },
            { id: 'errorAssociation', label: 'Errors linked to fields', description: 'Aria-describedby used' },
            { id: 'reviewData', label: 'Review before submit', description: 'For critical transactions' },
        ],
    },
    {
        id: 'timing',
        title: 'Timing & Interruptions',
        icon: <Bot className="w-4 h-4" />,
        items: [
            { id: 'sessionTimeout', label: 'Session timeout warning', description: 'User warned before data loss' },
        ],
    },
    {
        id: 'pointer',
        title: 'Pointer & Touch',
        icon: <CheckCircle2 className="w-4 h-4" />,
        items: [
            { id: 'touchTargets', label: 'Touch targets > 24px', description: 'Adequate size for tapping' },
        ],
    },
    {
        id: 'cognitive',
        title: 'Cognitive & Predictability',
        icon: <Bot className="w-4 h-4" />,
        items: [
            { id: 'consistentNav', label: 'Consistent navigation', description: 'Same order across pages' },
        ],
    },
    {
        id: 'media',
        title: 'Media Content',
        icon: <Volume2 className="w-4 h-4" />,
        items: [
            { id: 'mediaCaptions', label: 'Captions provided', description: 'For all pre-recorded video' },
        ],
    },
    {
        id: 'assistiveTech',
        title: 'Assistive Tech (Voice/Zoom)',
        icon: <Mic className="w-4 h-4" />,
        items: [
            { id: 'voiceControl', label: 'Voice control labels', description: 'Visual text in accessible name' },
        ],
    },
    {
        id: 'taskFlow',
        title: 'Task Flows',
        icon: <ClipboardCheck className="w-4 h-4" />,
        items: [
            { id: 'criticalFlows', label: 'Critical flows work', description: 'Signup, checkout, etc. tested' },
        ],
    },
];

interface ChecklistState {
    [categoryId: string]: {
        items: { [itemId: string]: boolean };
        notes: string;
    };
}

interface AutomatedResults {
    [testId: string]: {
        status: 'pass' | 'fail' | 'partial' | 'unable';
        details: string;
        automationAccuracy: number;
    };
}

function getInitialChecklistState(): ChecklistState {
    const state: ChecklistState = {};
    CHECKLIST_CATEGORIES.forEach((category) => {
        state[category.id] = { items: {}, notes: '' };
        category.items.forEach((item) => {
            state[category.id].items[item.id] = false;
        });
    });
    return state;
}

function ViolationCard({ violation, index }: { violation: any, index: number }) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div
            className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
        >
            <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                    <h4 className="font-mono text-sm font-semibold text-gray-900">
                        {violation.id}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                        {violation.help}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {/* WCAG Version Tags */}
                    {violation.tags && (
                        <div className="flex gap-1">
                            {violation.tags.some((t: string) => t.includes('wcag22')) && (
                                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full border border-purple-200">
                                    2.2
                                </span>
                            )}
                            {violation.tags.some((t: string) => t.includes('wcag21')) && !violation.tags.some((t: string) => t.includes('wcag22')) && (
                                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-200">
                                    2.1
                                </span>
                            )}
                            {violation.tags.some((t: string) => (t === 'wcag2a' || t === 'wcag2aa')) && !violation.tags.some((t: string) => t.includes('wcag21') || t.includes('wcag22')) && (
                                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full border border-blue-200">
                                    2.0
                                </span>
                            )}
                        </div>
                    )}
                    <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold border",
                        impactBadgeColors[violation.impact as keyof typeof impactBadgeColors] || impactBadgeColors.minor
                    )}>
                        {violation.impact?.charAt(0).toUpperCase() + violation.impact?.slice(1)}
                    </span>
                </div>
            </div>

            {violation.nodes && violation.nodes.length > 0 && (
                <div className="mb-3">
                    <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wide">Failing Element:</p>
                    <code className="block bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto font-mono">
                        {violation.nodes[0].html}
                    </code>

                    {isExpanded && violation.nodes.slice(1).map((node: any, idx: number) => (
                        <code key={idx} className="block mt-2 bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto font-mono animate-in fade-in slide-in-from-top-1">
                            {node.html}
                        </code>
                    ))}

                    {violation.nodes.length > 1 && (
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-xs text-blue-600 hover:text-blue-800 mt-2 font-medium flex items-center gap-1 transition-colors p-1 -ml-1 rounded hover:bg-blue-50"
                        >
                            {isExpanded ? (
                                <>
                                    Hide {violation.nodes.length - 1} instances
                                    <ChevronUp className="w-3 h-3" />
                                </>
                            ) : (
                                <>
                                    + {violation.nodes.length - 1} more {violation.nodes.length - 1 === 1 ? 'instance' : 'instances'}
                                    <ChevronDown className="w-3 h-3" />
                                </>
                            )}
                        </button>
                    )}
                </div>
            )}

            {violation.helpUrl && (
                <a
                    href={violation.helpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                    Learn how to fix this
                    <ExternalLink className="w-3 h-3" />
                </a>
            )}
        </div>
    );
}

export function ScanResultModal({ isOpen, onClose, scanResult }: ScanResultModalProps) {
    const [activeTab, setActiveTab] = useState<'issues' | 'checklist' | 'fixes' | 'eu'>('issues');

    // Checklist state
    const [checklistState, setChecklistState] = useState<ChecklistState>(getInitialChecklistState);
    const [checklistLoading, setChecklistLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [runningAutoTests, setRunningAutoTests] = useState(false);
    const [automatedResults, setAutomatedResults] = useState<AutomatedResults>({});
    const [autoTestScore, setAutoTestScore] = useState<number | null>(null);

    // AI Fixes state
    const [fixes, setFixes] = useState<any[]>([]);
    const [generatingFixes, setGeneratingFixes] = useState(false);
    const [fixError, setFixError] = useState<string | null>(null);

    // Extract violations from the scan result
    const getViolations = () => {
        if (!scanResult?.reportJson) return [];
        const report = scanResult.reportJson;

        // Try different data structures
        let violations = report.violations || [];

        // Handle multi-page reports
        if (report.pages && Array.isArray(report.pages)) {
            violations = report.pages.flatMap((p: any) => p.violations || []);
        }

        // Handle axe-core raw format
        if (report.results?.violations) {
            violations = report.results.violations;
        }

        return violations;
    };

    const violations = getViolations();
    const score = scanResult?.score;

    // Calculate total issues
    const totalIssues = violations.reduce((acc: number, v: any) => acc + (v.nodes?.length || 0), 0);
    const uniqueIssues = violations.length;

    // Load checklist data when opened
    useEffect(() => {
        if (isOpen && scanResult?.id) {
            setChecklistLoading(true);
            fetch(`/api/manual-checklist?scanId=${scanResult.id}`)
                .then((res) => res.json())
                .then((data) => {
                    if (data.checklist?.checklistData) {
                        setChecklistState(data.checklist.checklistData);
                    } else {
                        setChecklistState(getInitialChecklistState());
                    }
                })
                .catch(console.error)
                .finally(() => setChecklistLoading(false));
        }

        // Auto-switch to EU tab if EN data exists
        if (isOpen && scanResult?.reportJson?.en301549) {
            setActiveTab('eu');
        }
    }, [isOpen, scanResult?.id, scanResult?.reportJson?.en301549]);

    // Auto-run automated tests when checklist tab is opened
    useEffect(() => {
        if (activeTab === 'checklist' && scanResult?.targetUrl && Object.keys(automatedResults).length === 0) {
            runAutomatedTests();
        }
    }, [activeTab, scanResult?.targetUrl]);

    const runAutomatedTests = async () => {
        if (!scanResult?.targetUrl || runningAutoTests) return;

        setRunningAutoTests(true);
        try {
            const res = await fetch('/api/manual-test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: scanResult.targetUrl }),
            });

            if (res.ok) {
                const data = await res.json();
                const report = data.report;
                const results: AutomatedResults = {};

                Object.values(report.categories).forEach((cat: any) => {
                    cat.tests.forEach((test: any) => {
                        results[test.id] = {
                            status: test.status,
                            details: test.details,
                            automationAccuracy: test.automationAccuracy,
                        };
                    });
                });

                setAutomatedResults(results);
                setAutoTestScore(report.overallScore);

                // Auto-check passed items
                setChecklistState((prev) => {
                    const newState = { ...prev };
                    CHECKLIST_CATEGORIES.forEach((category) => {
                        newState[category.id] = {
                            ...prev[category.id],
                            items: { ...prev[category.id]?.items },
                        };
                        category.items.forEach((item) => {
                            if (results[item.id]?.status === 'pass') {
                                newState[category.id].items[item.id] = true;
                            }
                        });
                    });
                    return newState;
                });
            }
        } catch (err) {
            console.error('Error running automated tests:', err);
        } finally {
            setRunningAutoTests(false);
        }
    };

    const saveChecklist = async () => {
        if (!scanResult?.id) return;
        setSaving(true);
        try {
            await fetch('/api/manual-checklist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    scanId: scanResult.id,
                    checklistData: checklistState,
                    markComplete: false,
                }),
            });
        } catch (err) {
            console.error('Error saving checklist:', err);
        } finally {
            setSaving(false);
        }
    };

    const toggleItem = (categoryId: string, itemId: string) => {
        setChecklistState((prev) => ({
            ...prev,
            [categoryId]: {
                ...prev[categoryId],
                items: {
                    ...prev[categoryId]?.items,
                    [itemId]: !prev[categoryId]?.items?.[itemId],
                },
            },
        }));
    };

    const generateFixes = async () => {
        if (violations.length === 0) return;

        setGeneratingFixes(true);
        setFixError(null);

        try {
            const res = await fetch('/api/generate-fix', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    violations,
                    pageUrl: scanResult.targetUrl
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setFixes(data.fixes || []);
                setActiveTab('fixes');
            } else {
                const error = await res.json();
                setFixError(error.error || 'Failed to generate fixes');
            }
        } catch (err) {
            setFixError('Failed to generate fixes');
        } finally {
            setGeneratingFixes(false);
        }
    };

    // Calculate checklist progress
    const totalItems = CHECKLIST_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
    const completedItems = CHECKLIST_CATEGORIES.reduce((sum, cat) => {
        return sum + cat.items.filter((item) => checklistState[cat.id]?.items?.[item.id]).length;
    }, 0);
    const checklistProgress = Math.round((completedItems / totalItems) * 100);

    if (!isOpen || !scanResult) return null;

    const getScoreColor = (score: number | null) => {
        if (score === null) return 'text-gray-400';
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-amber-600';
        return 'text-red-600';
    };

    const getScoreBg = (score: number | null) => {
        if (score === null) return 'bg-gray-50 border-gray-200';
        if (score >= 80) return 'bg-green-50 border-green-200';
        if (score >= 60) return 'bg-amber-50 border-amber-200';
        return 'bg-red-50 border-red-200';
    };

    const isEnScan = !!scanResult?.reportJson?.en301549;
    const displayScore = isEnScan ? scanResult.reportJson.en301549.summary.score : scanResult?.score;
    const isCritical = isEnScan && scanResult.reportJson.en301549.summary.riskScore === 'CRITICAL';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 border border-gray-200/50">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center gap-4">
                        <div className={cn("px-4 py-2 rounded-xl border-2 font-bold text-2xl",
                            isCritical ? 'bg-red-50 border-red-200 text-red-600' : getScoreBg(displayScore),
                            isCritical ? 'text-red-700' : getScoreColor(displayScore)
                        )}>
                            {displayScore !== null && displayScore !== undefined ? displayScore : '--'}
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                {isEnScan ? 'EU Readiness Assessment' : 'Scan Results'}
                            </h2>
                            <p className="text-sm text-gray-500 truncate max-w-md">
                                {scanResult.repoName || scanResult.targetUrl || 'Unknown Target'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex border-b border-gray-100 bg-gray-50/50 px-6">
                    <button
                        onClick={() => setActiveTab('issues')}
                        className={cn(
                            "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px",
                            activeTab === 'issues'
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                        )}
                    >
                        <AlertTriangle className="w-4 h-4" />
                        Issues
                        {violations.length > 0 && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                                {violations.length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('checklist')}
                        className={cn(
                            "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px",
                            activeTab === 'checklist'
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                        )}
                    >
                        <ClipboardCheck className="w-4 h-4" />
                        Manual Checklist
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">
                            {checklistProgress}%
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab('fixes')}
                        className={cn(
                            "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px",
                            activeTab === 'fixes'
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                        )}
                    >
                        <Wand2 className="w-4 h-4" />
                        AI Fixes
                        {fixes.length > 0 && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                                {fixes.length}
                            </span>
                        )}
                    </button>

                    {scanResult?.reportJson?.en301549 && (
                        <button
                            onClick={() => setActiveTab('eu')}
                            className={cn(
                                "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px",
                                activeTab === 'eu'
                                    ? "border-blue-600 text-blue-600"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            )}
                        >
                            <Globe className="w-4 h-4" />
                            EU Compliance
                            <span className={cn(
                                "px-2 py-0.5 text-xs font-bold rounded-full",
                                scanResult.reportJson.en301549.summary.complianceStatus === 'Compliant' ? "bg-green-100 text-green-700" :
                                    scanResult.reportJson.en301549.summary.complianceStatus === 'Non-Compliant' ? "bg-red-100 text-red-700" :
                                        "bg-amber-100 text-amber-700"
                            )}>
                                {scanResult.reportJson.en301549.summary.riskScore}
                            </span>
                        </button>
                    )}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto">
                    {/* Issues Tab */}
                    {activeTab === 'issues' && (
                        <div className="p-6">
                            {violations.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Violations Found!</h3>
                                    <p className="text-gray-500 max-w-md mx-auto">
                                        Great job! The automated scan didn't find any accessibility violations.
                                        Consider running the manual checklist for a complete audit.
                                    </p>
                                    <button
                                        onClick={() => setActiveTab('checklist')}
                                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                    >
                                        <ClipboardCheck className="w-4 h-4" />
                                        Run Manual Checklist
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-end justify-between mb-6">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">
                                                {uniqueIssues} Unique Accessibility {uniqueIssues === 1 ? 'Issue' : 'Issues'}
                                            </h3>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {totalIssues} Total {totalIssues === 1 ? 'Issue' : 'Issues'} Detected
                                            </p>
                                        </div>
                                        <button
                                            onClick={generateFixes}
                                            disabled={generatingFixes}
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                                        >
                                            {generatingFixes ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Generating...
                                                </>
                                            ) : (
                                                <>
                                                    <Wand2 className="w-4 h-4" />
                                                    Generate AI Fixes
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {violations.map((violation: any, index: number) => (
                                        <ViolationCard
                                            key={`${violation.id}-${index}`}
                                            violation={violation}
                                            index={index}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Manual Checklist Tab */}
                    {activeTab === 'checklist' && (
                        <div className="p-6">
                            {/* Auto-test banner */}

                            <div className={cn(
                                "flex items-center justify-between mb-6 p-4 rounded-xl border",
                                scanResult.targetUrl
                                    ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100"
                                    : "bg-gray-50 border-gray-200"
                            )}>
                                <div className="flex items-center gap-3">
                                    <div className={cn("p-2 rounded-lg", scanResult.targetUrl ? "bg-blue-100" : "bg-gray-200")}>
                                        <Bot className={cn("w-5 h-5", scanResult.targetUrl ? "text-blue-600" : "text-gray-500")} />
                                    </div>
                                    <div>
                                        <p className={cn("font-medium", scanResult.targetUrl ? "text-blue-900" : "text-gray-700")}>
                                            {scanResult.targetUrl
                                                ? (autoTestScore !== null
                                                    ? `Automated pre-check: ${autoTestScore}% score`
                                                    : 'Run automated tests to pre-fill results')
                                                : "Automated tests unavailable for Repo scans"}
                                        </p>
                                        <p className={cn("text-sm", scanResult.targetUrl ? "text-blue-600/70" : "text-gray-500")}>
                                            {scanResult.targetUrl
                                                ? `${completedItems} of ${totalItems} items verified`
                                                : "Automated verification is only available for live website URL scans."}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={runAutomatedTests}
                                    disabled={runningAutoTests || !scanResult.targetUrl}
                                    className={cn(
                                        "inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm",
                                        scanResult.targetUrl
                                            ? "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                                            : "bg-gray-200 text-gray-500 cursor-not-allowed"
                                    )}
                                >
                                    {runningAutoTests ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Running...
                                        </>
                                    ) : (
                                        <>
                                            <Zap className="w-4 h-4" />
                                            {scanResult.targetUrl
                                                ? (autoTestScore !== null ? 'Re-run' : 'Run Tests')
                                                : 'Not Available'}
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Progress bar */}
                            <div className="mb-6">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600 font-medium">Progress</span>
                                    <span className="text-gray-500">{checklistProgress}%</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className={cn(
                                            "h-full transition-all duration-500 rounded-full",
                                            checklistProgress === 100 ? "bg-green-500" : "bg-blue-600"
                                        )}
                                        style={{ width: `${checklistProgress}%` }}
                                    />
                                </div>
                            </div>

                            {checklistLoading ? (
                                <div className="flex items-center justify-center h-64">
                                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {CHECKLIST_CATEGORIES.map((category) => (
                                        <div key={category.id} className="border border-gray-200 rounded-xl overflow-hidden">
                                            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-1.5 bg-white rounded-lg text-blue-600 shadow-sm">
                                                        {category.icon}
                                                    </div>
                                                    <h4 className="font-semibold text-gray-900">{category.title}</h4>
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    {category.items.filter((item) => checklistState[category.id]?.items?.[item.id]).length} / {category.items.length}
                                                </span>
                                            </div>
                                            <div className="divide-y divide-gray-100">
                                                {category.items.map((item) => {
                                                    const isChecked = checklistState[category.id]?.items?.[item.id] || false;
                                                    const autoResult = automatedResults[item.id];

                                                    return (
                                                        <label
                                                            key={item.id}
                                                            className={cn(
                                                                "flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors",
                                                                isChecked ? "bg-green-50/50" : "hover:bg-gray-50"
                                                            )}
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleItem(category.id, item.id)}
                                                                className="mt-0.5 flex-shrink-0"
                                                            >
                                                                {isChecked ? (
                                                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                                ) : (
                                                                    <Circle className="w-5 h-5 text-gray-300" />
                                                                )}
                                                            </button>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <p className={cn(
                                                                        "font-medium text-sm",
                                                                        isChecked ? "text-green-700" : "text-gray-900"
                                                                    )}>
                                                                        {item.label}
                                                                    </p>
                                                                    {autoResult && (
                                                                        <span className={cn(
                                                                            "text-xs px-2 py-0.5 rounded-full font-medium",
                                                                            autoResult.status === 'pass' ? "bg-green-100 text-green-700" :
                                                                                autoResult.status === 'fail' ? "bg-red-100 text-red-700" :
                                                                                    autoResult.status === 'partial' ? "bg-amber-100 text-amber-700" :
                                                                                        "bg-gray-100 text-gray-600"
                                                                        )}>
                                                                            {autoResult.status === 'pass' ? 'Auto ✓' :
                                                                                autoResult.status === 'fail' ? 'Auto ✗' :
                                                                                    autoResult.status === 'partial' ? 'Review' : 'Manual'}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-sm text-gray-500 mt-0.5">{item.description}</p>
                                                                {autoResult && autoResult.status !== 'pass' && autoResult.details && (
                                                                    <p className="text-xs text-amber-600 mt-1 italic">{autoResult.details}</p>
                                                                )}
                                                            </div>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* AI Fixes Tab */}
                    {activeTab === 'fixes' && (
                        <div className="p-6">
                            {fixes.length === 0 && !generatingFixes ? (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Wand2 className="w-8 h-8 text-blue-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Fixes Generated Yet</h3>
                                    <p className="text-gray-500 max-w-md mx-auto mb-4">
                                        {violations.length > 0
                                            ? "Generate AI-powered code fixes for the detected violations."
                                            : "No violations found. Run a scan to detect issues."}
                                    </p>
                                    {violations.length > 0 && (
                                        <button
                                            onClick={generateFixes}
                                            disabled={generatingFixes}
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                                        >
                                            <Wand2 className="w-4 h-4" />
                                            Generate AI Fixes
                                        </button>
                                    )}
                                    {fixError && (
                                        <p className="mt-4 text-red-600 text-sm">{fixError}</p>
                                    )}
                                </div>
                            ) : generatingFixes ? (
                                <div className="flex flex-col items-center justify-center py-16">
                                    <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Generating AI Fixes...</h3>
                                    <p className="text-gray-500">Analyzing violations and creating code solutions</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
                                        {fixes.length} AI-Generated {fixes.length === 1 ? 'Fix' : 'Fixes'}
                                    </h3>
                                    {fixes.map((fix: any, index: number) => (
                                        <div key={index} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                                            <div className="flex items-start justify-between gap-4 mb-3">
                                                <h4 className="font-mono text-sm font-semibold text-gray-900">
                                                    {fix.id}
                                                </h4>
                                                <span className={cn(
                                                    "px-3 py-1 rounded-full text-xs font-bold border",
                                                    impactBadgeColors[fix.impact as keyof typeof impactBadgeColors] || impactBadgeColors.minor
                                                )}>
                                                    {fix.impact?.charAt(0).toUpperCase() + fix.impact?.slice(1)}
                                                </span>
                                            </div>

                                            {fix.fix && (
                                                <>
                                                    <p className="text-sm text-gray-600 mb-3">{fix.fix.explanation}</p>
                                                    <div>
                                                        <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wide">Suggested Fix:</p>
                                                        <code className="block bg-green-50 border border-green-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto font-mono whitespace-pre-wrap">
                                                            {fix.fix.suggestedCode}
                                                        </code>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    {/* EU Compliance Tab */}
                    {activeTab === 'eu' && scanResult?.reportJson?.en301549 && (
                        <div className="p-6">
                            {/* Summary Card */}
                            <div className="flex items-center justify-between p-6 bg-slate-50 border border-slate-200 rounded-xl mb-6">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-1">EN 301 549 Compliance Report</h3>
                                    <div className="flex items-center gap-3 mt-2">
                                        <div className={cn(
                                            "flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border",
                                            scanResult.reportJson.en301549.summary.riskScore === 'CRITICAL' ? "bg-red-100 text-red-700 border-red-200" :
                                                scanResult.reportJson.en301549.summary.riskScore === 'HIGH' ? "bg-orange-100 text-orange-700 border-orange-200" :
                                                    "bg-green-100 text-green-700 border-green-200"
                                        )}>
                                            <AlertTriangle className="w-4 h-4" />
                                            Risk: {scanResult.reportJson.en301549.summary.riskScore}
                                        </div>
                                        <div className={cn(
                                            "px-3 py-1 rounded-full text-sm font-semibold border bg-white border-slate-200 text-slate-600"
                                        )}>
                                            Status: {scanResult.reportJson.en301549.summary.complianceStatus}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-3xl font-bold text-slate-900">{scanResult.reportJson.en301549.summary.score}%</div>
                                    <div className="text-sm text-slate-500">Compliance Score</div>
                                </div>
                            </div>

                            {/* Clauses List */}
                            <div className="space-y-4">
                                {scanResult.reportJson.en301549.clauses.map((clause: any) => (
                                    <div key={clause.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white hover:shadow-sm transition-shadow">
                                        <div className="p-4 flex items-start justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="font-semibold text-slate-900">Clause {clause.id}: {clause.title}</h4>
                                                    <span className={cn(
                                                        "text-xs px-2 py-0.5 rounded-full font-bold border",
                                                        clause.status === 'PASS_VERIFIED' ? "bg-green-100 text-green-700 border-green-200" :
                                                            clause.status === 'PASS_INHERITED' ? "bg-blue-100 text-blue-700 border-blue-200" :
                                                                clause.status === 'FAIL' ? "bg-red-100 text-red-700 border-red-200" :
                                                                    "bg-amber-100 text-amber-700 border-amber-200"
                                                    )}>
                                                        {clause.status.replace('_', ' ')}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600">{clause.description}</p>

                                                {/* Reasons / Details */}
                                                {clause.reasons && clause.reasons.length > 0 && (
                                                    <div className="mt-3 p-3 bg-slate-50 rounded-lg text-sm border border-slate-100">
                                                        {clause.reasons.map((reason: string, i: number) => (
                                                            <div key={i} className="flex items-start gap-2 text-slate-700 mb-1 last:mb-0">
                                                                <Circle className="w-1.5 h-1.5 mt-2 fill-slate-400 text-slate-400" />
                                                                <span>{reason}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {activeTab === 'checklist' && (
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-end">
                        <button
                            onClick={saveChecklist}
                            disabled={saving}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                        >
                            {saving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            Save Progress
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
