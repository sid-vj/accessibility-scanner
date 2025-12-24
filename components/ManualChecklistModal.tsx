'use client';

import { useState, useEffect, useCallback } from 'react';
import { X, ClipboardCheck, Keyboard, Volume2, Mic, Eye, CheckCircle2, Circle, Save, Loader2, Zap, Bot, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ManualChecklistModalProps {
    isOpen: boolean;
    onClose: () => void;
    scanId: string;
    targetUrl?: string; // URL to run automated tests against
}

interface ChecklistCategory {
    id: string;
    title: string;
    icon: React.ReactNode;
    items: { id: string; label: string; description: string }[];
}

interface CategoryState {
    items: { [itemId: string]: boolean };
    notes: string;
}

interface ChecklistState {
    [categoryId: string]: CategoryState;
}

interface AutomatedResult {
    status: 'pass' | 'fail' | 'partial' | 'unable';
    details: string;
    automationAccuracy: number;
}

interface AutomatedResults {
    [testId: string]: AutomatedResult;
}

const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
    {
        id: 'keyboardNavigation',
        title: 'Keyboard Navigation',
        icon: <Keyboard className="w-5 h-5" />,
        items: [
            { id: 'tabOrder', label: 'Tab order follows visual layout', description: 'Press Tab and verify focus moves in a logical order' },
            { id: 'focusVisible', label: 'Focus indicator visible on all elements', description: 'Ensure focus ring is clearly visible on every interactive element' },
            { id: 'skipLinks', label: 'Skip links function correctly', description: 'Test "Skip to content" links if present' },
            { id: 'modalFocusTrap', label: 'Modal dialogs trap focus', description: 'When a modal opens, Tab should cycle within the modal' },
            { id: 'noKeyboardTraps', label: 'No keyboard traps exist', description: 'Verify you can Tab away from all elements' },
        ],
    },
    {
        id: 'screenReader',
        title: 'Screen Reader Testing',
        icon: <Volume2 className="w-5 h-5" />,
        items: [
            { id: 'pageTitle', label: 'Page title announces correctly', description: 'Screen reader should announce a meaningful page title' },
            { id: 'headingStructure', label: 'Headings provide clear structure', description: 'Navigate by headings (H key in NVDA/JAWS)' },
            { id: 'formLabels', label: 'Form labels read correctly', description: 'Each form field should announce its label' },
            { id: 'errorAnnouncements', label: 'Errors announced when they occur', description: 'Submit invalid forms and verify errors are announced' },
            { id: 'liveRegions', label: 'Live regions update appropriately', description: 'Dynamic content updates should be announced' },
        ],
    },
    {
        id: 'assistiveTech',
        title: 'Assistive Tech Compatibility',
        icon: <Mic className="w-5 h-5" />,
        items: [
            { id: 'voiceControl', label: 'Voice commands work for buttons', description: 'Say "click [button name]" with voice control software' },
            { id: 'zoomUsable', label: 'Usable at 200% zoom', description: 'Zoom to 200% and verify all content is accessible' },
            { id: 'highContrast', label: 'High contrast mode works', description: 'Enable OS high contrast and check visibility' },
        ],
    },
    {
        id: 'contentFocus',
        title: 'Content & Focus Order',
        icon: <Eye className="w-5 h-5" />,
        items: [
            { id: 'focusIndicatorVisible', label: 'Focus indicators are clearly visible', description: 'Focus styling has sufficient contrast' },
            { id: 'labelsMatch', label: 'Visible labels match accessible names', description: 'What you see should match what screen readers announce' },
            { id: 'errorMessagesClear', label: 'Error messages are clear and helpful', description: 'Errors explain how to fix the issue' },
            { id: 'instructionsClear', label: 'Instructions appear before forms', description: 'Required field indicators and format hints are visible' },
        ],
    },
];

function getInitialState(): ChecklistState {
    const state: ChecklistState = {};
    CHECKLIST_CATEGORIES.forEach((category) => {
        state[category.id] = { items: {}, notes: '' };
        category.items.forEach((item) => {
            state[category.id].items[item.id] = false;
        });
    });
    return state;
}

export function ManualChecklistModal({ isOpen, onClose, scanId, targetUrl }: ManualChecklistModalProps) {
    const [checklistState, setChecklistState] = useState<ChecklistState>(getInitialState);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [isComplete, setIsComplete] = useState(false);

    // Automated test state
    const [runningAutoTests, setRunningAutoTests] = useState(false);
    const [automatedResults, setAutomatedResults] = useState<AutomatedResults>({});
    const [autoTestScore, setAutoTestScore] = useState<number | null>(null);
    const [autoTestError, setAutoTestError] = useState<string | null>(null);

    // Load existing checklist data
    useEffect(() => {
        if (isOpen && scanId) {
            setLoading(true);
            fetch(`/api/manual-checklist?scanId=${scanId}`)
                .then((res) => res.json())
                .then((data) => {
                    if (data.checklist?.checklistData) {
                        setChecklistState(data.checklist.checklistData);
                        setIsComplete(!!data.checklist.completedAt);
                    } else {
                        setChecklistState(getInitialState());
                        setIsComplete(false);
                    }
                })
                .catch((err) => {
                    console.error('Error loading checklist:', err);
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [isOpen, scanId]);

    // Run automated pre-check tests
    const runAutomatedTests = async () => {
        if (!targetUrl) {
            setAutoTestError('No target URL available for automated testing');
            return;
        }

        setRunningAutoTests(true);
        setAutoTestError(null);

        try {
            const res = await fetch('/api/manual-test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: targetUrl }),
            });

            if (!res.ok) {
                throw new Error('Failed to run automated tests');
            }

            const data = await res.json();
            const report = data.report;

            // Extract results for each test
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

            // Auto-check items that passed automated tests
            setChecklistState((prev) => {
                const newState = { ...prev };
                CHECKLIST_CATEGORIES.forEach((category) => {
                    newState[category.id] = {
                        ...prev[category.id],
                        items: { ...prev[category.id]?.items },
                    };
                    category.items.forEach((item) => {
                        const autoResult = results[item.id];
                        if (autoResult?.status === 'pass') {
                            newState[category.id].items[item.id] = true;
                        }
                    });
                });
                return newState;
            });

        } catch (err) {
            console.error('Error running automated tests:', err);
            setAutoTestError('Failed to run automated tests. Please try again.');
        } finally {
            setRunningAutoTests(false);
        }
    };

    // Auto-save with debounce
    const saveChecklist = useCallback(async (markComplete = false) => {
        if (!scanId) return;

        setSaving(true);
        try {
            const res = await fetch('/api/manual-checklist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    scanId,
                    checklistData: checklistState,
                    markComplete,
                }),
            });

            if (res.ok) {
                setLastSaved(new Date());
                if (markComplete) {
                    setIsComplete(true);
                }
            }
        } catch (err) {
            console.error('Error saving checklist:', err);
        } finally {
            setSaving(false);
        }
    }, [scanId, checklistState]);

    // Calculate progress
    const totalItems = CHECKLIST_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
    const completedItems = CHECKLIST_CATEGORIES.reduce((sum, cat) => {
        return sum + cat.items.filter((item) => checklistState[cat.id]?.items?.[item.id]).length;
    }, 0);
    const progressPercent = Math.round((completedItems / totalItems) * 100);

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

    const updateNotes = (categoryId: string, notes: string) => {
        setChecklistState((prev) => ({
            ...prev,
            [categoryId]: {
                ...prev[categoryId],
                notes,
            },
        }));
    };

    // Get status badge for automated result
    const getAutoResultBadge = (testId: string) => {
        const result = automatedResults[testId];
        if (!result) return null;

        const badges = {
            pass: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Auto ✓' },
            fail: { bg: 'bg-red-100', text: 'text-red-700', label: 'Auto ✗' },
            partial: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Review' },
            unable: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Manual' },
        };

        const badge = badges[result.status];
        return (
            <span
                className={cn("text-xs px-2 py-0.5 rounded-full font-medium", badge.bg, badge.text)}
                title={`${result.details} (${result.automationAccuracy}% accuracy)`}
            >
                {badge.label}
            </span>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white border border-black/5 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 ring-1 ring-black/5">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-black/5 bg-white/50 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 rounded-xl">
                            <ClipboardCheck className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-foreground">Manual Verification Checklist</h2>
                            <p className="text-sm text-muted-foreground">Tests that require human judgment</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {autoTestScore !== null && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                                <Bot className="w-4 h-4" />
                                Auto: {autoTestScore}%
                            </span>
                        )}
                        {isComplete && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium">
                                <CheckCircle2 className="w-4 h-4" />
                                Verified
                            </span>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Automated Test Banner */}
                {targetUrl && (
                    <div className="px-6 py-3 border-b border-black/5 bg-gradient-to-r from-blue-50 to-indigo-50">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm">
                                <Zap className="w-4 h-4 text-blue-600" />
                                <span className="text-blue-900 font-medium">
                                    {Object.keys(automatedResults).length > 0
                                        ? `Automated pre-check complete (${autoTestScore}% score)`
                                        : 'Run automated tests to pre-fill results'}
                                </span>
                            </div>
                            <button
                                onClick={runAutomatedTests}
                                disabled={runningAutoTests}
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50"
                            >
                                {runningAutoTests ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Running Tests...
                                    </>
                                ) : (
                                    <>
                                        <Bot className="w-4 h-4" />
                                        {Object.keys(automatedResults).length > 0 ? 'Re-run Tests' : 'Run Pre-Check'}
                                    </>
                                )}
                            </button>
                        </div>
                        {autoTestError && (
                            <div className="mt-2 flex items-center gap-2 text-sm text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                {autoTestError}
                            </div>
                        )}
                    </div>
                )}

                {/* Progress Bar */}
                <div className="px-6 py-4 border-b border-black/5 bg-muted/20">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-foreground">Progress</span>
                        <span className="text-sm text-muted-foreground">
                            {completedItems} of {totalItems} items ({progressPercent}%)
                        </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "h-full transition-all duration-500 ease-out rounded-full",
                                progressPercent === 100 ? "bg-emerald-500" : "bg-primary"
                            )}
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        CHECKLIST_CATEGORIES.map((category) => (
                            <div key={category.id} className="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">
                                {/* Category Header */}
                                <div className="flex items-center justify-between px-5 py-4 bg-muted/30 border-b border-black/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white rounded-lg shadow-sm text-primary">
                                            {category.icon}
                                        </div>
                                        <h3 className="font-semibold text-foreground">{category.title}</h3>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {category.items.filter((item) => checklistState[category.id]?.items?.[item.id]).length} / {category.items.length}
                                    </span>
                                </div>

                                {/* Checklist Items */}
                                <div className="divide-y divide-black/5">
                                    {category.items.map((item) => {
                                        const isChecked = checklistState[category.id]?.items?.[item.id] || false;
                                        const autoResult = automatedResults[item.id];

                                        return (
                                            <label
                                                key={item.id}
                                                className={cn(
                                                    "flex items-start gap-4 px-5 py-4 cursor-pointer transition-colors",
                                                    isChecked ? "bg-emerald-50/50" : "hover:bg-muted/20"
                                                )}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => toggleItem(category.id, item.id)}
                                                    className="mt-0.5 flex-shrink-0"
                                                >
                                                    {isChecked ? (
                                                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                                    ) : (
                                                        <Circle className="w-5 h-5 text-gray-300" />
                                                    )}
                                                </button>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <p className={cn(
                                                            "font-medium transition-colors",
                                                            isChecked ? "text-emerald-700" : "text-foreground"
                                                        )}>
                                                            {item.label}
                                                        </p>
                                                        {getAutoResultBadge(item.id)}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-0.5">
                                                        {item.description}
                                                    </p>
                                                    {autoResult && autoResult.status !== 'pass' && (
                                                        <p className="text-xs text-amber-600 mt-1 italic">
                                                            {autoResult.details}
                                                        </p>
                                                    )}
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>

                                {/* Notes */}
                                <div className="px-5 py-4 bg-muted/10 border-t border-black/5">
                                    <textarea
                                        placeholder="Add notes for this category..."
                                        value={checklistState[category.id]?.notes || ''}
                                        onChange={(e) => updateNotes(category.id, e.target.value)}
                                        className="w-full px-3 py-2 text-sm bg-white border border-black/5 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
                                        rows={2}
                                    />
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-black/5 bg-white/50 backdrop-blur-sm flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                        {lastSaved && (
                            <span>Last saved: {lastSaved.toLocaleTimeString()}</span>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => saveChecklist(false)}
                            disabled={saving}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-black/10 hover:bg-gray-50 text-foreground rounded-xl transition-colors text-sm font-medium shadow-sm disabled:opacity-50"
                        >
                            {saving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            Save Progress
                        </button>
                        {!isComplete && progressPercent === 100 && (
                            <button
                                onClick={() => saveChecklist(true)}
                                disabled={saving}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors text-sm font-medium shadow-lg disabled:opacity-50"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Mark as Verified
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
