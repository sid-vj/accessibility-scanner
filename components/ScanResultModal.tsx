'use client';

import { useState, useEffect, useCallback } from 'react';
import { X, AlertTriangle, Wand2, ClipboardCheck, Keyboard, Volume2, Mic, Eye, CheckCircle2, Circle, Save, Loader2, Zap, Bot, AlertCircle, ExternalLink, ChevronRight, ChevronDown, ChevronUp, Globe } from 'lucide-react';
import { cn } from "@/lib/utils";
import { PDFExportButton } from './PDFExportButton';
import { getEnClauseForRule } from '@/lib/en-301-549-data';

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
            { id: 'tabOrder', label: 'Logical tab order', description: 'Tab order follows visual layout', wcagId: '2.4.3', minVersion: '2.0', guidance: 'Press Tab repeatedly to navigate through the page. Ensure focus moves logically from top-to-bottom, left-to-right (in LTR), matching the visual layout.' },
            { id: 'focusVisible', label: 'Focus indicator visible', description: 'Clearly visible on all interactive elements', wcagId: '2.4.7', minVersion: '2.0', guidance: 'Tab through all interactive elements (links, buttons, inputs). Verify that a visible outline or focus style appears on the element currently in focus.' },
            { id: 'noKeyboardTraps', label: 'No keyboard traps', description: 'Focus never gets stuck in an element', wcagId: '2.1.2', minVersion: '2.0', guidance: 'Navigate into complex widgets (like video players or code editors). Ensure you can navigate OUT using only the keyboard (usually Tab, Shift+Tab, or Esc).' },
            { id: 'skipLinks', label: 'Skip to content links', description: 'Mechanism to bypass repeated blocks exists', wcagId: '2.4.1', minVersion: '2.0', guidance: 'Press Tab immediately after page load. A "Skip to Main Content" link should appear. Activate it and ensure focus moves to the main content area.' },
            { id: 'modalFocusTrap', label: 'Modal focus management', description: 'Focus stays within open modals', wcagId: '2.4.3', minVersion: '2.0', guidance: 'Open a modal dialog. Tab through its content. Focus should cycle ONLY within the modal and not leak to the background page. Closing it should return focus to the trigger.' },
        ],
    },
    {
        id: 'screenReader',
        title: 'Screen Reader & Semantics',
        icon: <Volume2 className="w-4 h-4" />,
        items: [
            { id: 'pageTitle', label: 'Page title is meaningful', description: 'Describes topic or purpose', wcagId: '2.4.2', minVersion: '2.0', guidance: 'Check the browser tab title. It should uniquely describe the current page and its purpose (e.g., "Checkout - StoreName" rather than just "StoreName").' },
            { id: 'headingStructure', label: 'Logical heading hierarchy', description: 'H1-H6 follow visual structure', wcagId: '1.3.1', minVersion: '2.0', guidance: 'Use a headings map extension or inspect source. Ensure H1 is the main title, followed by H2s for sections, H3s for subsections, without skipping levels.' },
            { id: 'formLabels', label: 'Forms have accessible names', description: 'Labels or aria-label present', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Ensure every input field has a visible <label> linked via "for/id", or has a descriptive "aria-label" if a visible label is not design-appropriate.' },
            { id: 'errorAnnouncements', label: 'Errors are announced', description: 'Alert roles or live regions used', wcagId: '4.1.3', minVersion: '2.1', guidance: 'Trigger a form validation error. Listen with a screen reader (or check for role="alert"). The error message should be announced immediately without moving focus manually.' },
            { id: 'liveRegions', label: 'Dynamic content announced', description: 'Live regions for updates', wcagId: '4.1.3', minVersion: '2.1', guidance: 'Perform actions that update content (like filtering a list). Ensure the update (e.g., "5 results found") is announced by a screen reader using aria-live regions.' },
        ],
    },
    {
        id: 'visual',
        title: 'Visual & Perceptual',
        icon: <Eye className="w-4 h-4" />,
        items: [
            { id: 'colorDependence', label: 'No color-only info', description: 'Information not conveyed by color alone', wcagId: '1.4.1', minVersion: '2.0', guidance: 'View the page in grayscale. Ensure links are distinguishable (underlines) and error states/charts are understandable without color capability.' },
            { id: 'textContrast', label: 'Sufficient text contrast', description: 'Ratio meets 4.5:1 (AA)', wcagId: '1.4.3', minVersion: '2.0', guidance: 'Use a color picker tool to sample text and background colors. Ensure regular text has a 4.5:1 ratio and large text has 3:1.' },
            { id: 'errorVisuals', label: 'Error states visible', description: 'Errors clearly distinguished visually', wcagId: '1.4.1', minVersion: '2.0', guidance: 'Submit an empty form. Ensure error fields have visual indicators (thick borders, icons) in addition to just red color.' },
            { id: 'placeholderLabel', label: 'Placeholders not used as labels', description: 'Real labels present', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Check form fields. If you type in a field and the "label" disappears, it was a placeholder. Ensure persistent labels exist outside the field.' },
        ],
    },
    {
        id: 'reflow',
        title: 'Reflow & Zoom',
        icon: <Zap className="w-4 h-4" />,
        items: [
            { id: 'zoom200', label: 'Usable at 200% zoom', description: 'No loss of functionality', wcagId: '1.4.4', minVersion: '2.0', guidance: 'Set browser zoom to 200%. navigate the site. Ensure no text overlaps, functionality is not hidden, and horizontal scrolling is not required for reading text.' },
            { id: 'reflow320', label: 'Reflows at 320px', description: 'No horizontal scrolling (except maps/diagrams)', wcagId: '1.4.10', minVersion: '2.1', guidance: 'Set browser viewport width to 320px (or roughly 400% zoom). content should stack vertically. Horizontal scrolling should not be needed to read sentences.' },
        ],
    },
    {
        id: 'motion',
        title: 'Motion & Sensory',
        icon: <Zap className="w-4 h-4" />,
        items: [
            { id: 'reduceMotion', label: 'Respects reduced motion', description: 'Animations disabled/simplified', wcagId: '2.3.3', minVersion: '2.2', guidance: 'Enable "prefers-reduced-motion" in OS settings. Reload. Animations should be disabled or replaced with simple fades.' },
            { id: 'autoPlay', label: 'Auto-play can be paused', description: 'Controls for moving content', wcagId: '2.2.2', minVersion: '2.0', guidance: 'If there are carousels or auto-playing videos, ensure there is a clearly visible Pause or Stop button to halt the motion.' },
        ],
    },
    {
        id: 'forms',
        title: 'Forms & Error Prevention',
        icon: <ClipboardCheck className="w-4 h-4" />,
        items: [
            { id: 'formInstructions', label: 'Instructions provided', description: 'Clear guidance before inputs', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Check complex fields (date formats, passwords). Explicit instructions (e.g., "DD/MM/YYYY") should be visible before typing.' },
            { id: 'requiredFields', label: 'Required fields indicated', description: 'Visible and programmatic indicator', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Required fields should be visually distinct (e.g., "*") and programmatically marked (required attribute or aria-required="true").' },
            { id: 'errorAssociation', label: 'Errors linked to fields', description: 'Aria-describedby used', wcagId: '3.3.1', minVersion: '2.0', guidance: 'Inspect an error message HTML. It should have an ID, and the input field should point to it via "aria-describedby".' },
            { id: 'reviewData', label: 'Review before submit', description: 'For critical transactions', wcagId: '3.3.4', minVersion: '2.0', guidance: 'For financial/legal submissions, ensure a confirmation step exists allowing the user to review and correct data before final commitment.' },
        ],
    },
    {
        id: 'timing',
        title: 'Timing & Interruptions',
        icon: <Bot className="w-4 h-4" />,
        items: [
            { id: 'sessionTimeout', label: 'Session timeout warning', description: 'User warned before data loss', wcagId: '2.2.1', minVersion: '2.0', guidance: 'Wait for a session timeout. A warning dialog should appear beforehand, offering a way to extend the session (e.g., "Press any key to continue").' },
        ],
    },
    {
        id: 'pointer',
        title: 'Pointer & Touch',
        icon: <CheckCircle2 className="w-4 h-4" />,
        items: [
            { id: 'touchTargets', label: 'Touch targets > 24px', description: 'Adequate size for tapping', wcagId: '2.5.8', minVersion: '2.2', guidance: 'Measure clickable elements. They should be at least 24x24 px, or have sufficient spacing so a finger tap does not accidental hit adjacent targets.' },
        ],
    },
    {
        id: 'cognitive',
        title: 'Cognitive & Predictability',
        icon: <Bot className="w-4 h-4" />,
        items: [
            { id: 'consistentNav', label: 'Consistent navigation', description: 'Same order across pages', wcagId: '3.2.3', minVersion: '2.0', guidance: 'Visit multiple pages. Ensure the header, navigation menu, and search bar appear in the same relative location and order on each page.' },
        ],
    },
    {
        id: 'media',
        title: 'Media Content',
        icon: <Volume2 className="w-4 h-4" />,
        items: [
            { id: 'mediaCaptions', label: 'Captions provided', description: 'For all pre-recorded video', wcagId: '1.2.2', minVersion: '2.0', guidance: 'Play videos with audio. Turn on captions (CC). Verify they are synchronized, accurate, and identify speakers/sounds.' },
        ],
    },
    {
        id: 'assistiveTech',
        title: 'Assistive Tech (Voice/Zoom)',
        icon: <Mic className="w-4 h-4" />,
        items: [
            { id: 'voiceControl', label: 'Voice control labels', description: 'Visual text in accessible name', wcagId: '2.5.3', minVersion: '2.1', guidance: 'Use Voice Access or try to match the button text. The programmatic accessible name (aria-label) must start with the same text as the visual label.' },
        ],
    },
    {
        id: 'taskFlow',
        title: 'Task Flows',
        icon: <ClipboardCheck className="w-4 h-4" />,
        items: [
            { id: 'criticalFlows', label: 'Critical flows work', description: 'Signup, checkout, etc. tested', wcagId: 'N/A', minVersion: '2.0', guidance: 'Manually complete the primary goals of the site (Buy a product, Sign up, Search). Ensure no barriers exist for keyboard-only or screen reader users.' },
        ],
    },
];

const HEURISTIC_MAPPING: { [key: string]: string[] } = {
    'mediaCaptions': ['heuristic-media-present'],
    'formLabels': ['label', 'select-name', 'input-purpose-missing'],
    'focusVisible': ['focus-visible-enhanced'],
    'noKeyboardTraps': ['keyboard-trap-detection'],
    'reflow320': ['reflow-320px'],
    'errorAnnouncements': ['status-messages-missing'],
    'pageTitle': ['document-title'],
    'headingStructure': ['heading-order'],
    'colorDependence': ['color-contrast'],
};

interface VerificationMetadata {
    verifiedAt: string;
    verifiedBy: string;
}

interface ChecklistState {
    [categoryId: string]: {
        items: { [itemId: string]: boolean };
        verifications?: { [itemId: string]: VerificationMetadata };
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

function ViolationCard({ violation, index, isEuScan }: { violation: any, index: number, isEuScan?: boolean }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const euClauseId = violation.enClause || (isEuScan ? getEnClauseForRule(violation.id) : null);

    // Extract WCAG criteria from the violation (new enhanced format) or from tags
    const wcagCriteria = violation.wcagCriteria || [];
    const wcagFromTags = violation.tags?.filter((t: string) => t.match(/wcag\d{3}/))
        .map((t: string) => {
            const match = t.match(/wcag(\d)(\d)(\d)/);
            return match ? `${match[1]}.${match[2]}.${match[3]}` : null;
        })
        .filter(Boolean) || [];
    const displayWcag = wcagCriteria.length > 0 ? wcagCriteria : wcagFromTags;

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
                    <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold border",
                        impactBadgeColors[violation.impact as keyof typeof impactBadgeColors] || impactBadgeColors.minor
                    )}>
                        {violation.impact?.charAt(0).toUpperCase() + violation.impact?.slice(1)}
                    </span>
                </div>
            </div>

            {/* WCAG & EN Clause Information */}
            <div className="flex flex-wrap gap-2 mb-3">
                {/* WCAG Clause Badges */}
                {displayWcag.length > 0 && (
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-500">WCAG:</span>
                        {displayWcag.map((criterion: string, idx: number) => (
                            <span key={idx} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded border border-blue-200">
                                {criterion}
                            </span>
                        ))}
                    </div>
                )}

                {/* EN 301 549 Clause Badge */}
                {euClauseId && (
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-500">EN:</span>
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded border border-purple-200">
                            {euClauseId}
                        </span>
                        {violation.enClauseTitle && (
                            <span className="text-xs text-gray-500 hidden sm:inline">
                                {violation.enClauseTitle}
                            </span>
                        )}
                    </div>
                )}

                {/* WCAG Level */}
                {violation.wcagLevel && (
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded border border-gray-200">
                        Level {violation.wcagLevel}
                    </span>
                )}
            </div>

            {violation.nodes && violation.nodes.length > 0 && (
                <div className="mb-3">
                    {/* Location info for source analysis */}
                    {violation.nodes[0].filePath && (
                        <p className="text-xs text-purple-600 font-medium mb-1 flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            {violation.nodes[0].filePath}
                            {violation.nodes[0].line && (
                                <span className="text-purple-500">
                                    :{violation.nodes[0].line}
                                    {violation.nodes[0].column && `:${violation.nodes[0].column}`}
                                </span>
                            )}
                        </p>
                    )}
                    <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wide">Failing Element:</p>
                    <code className="block bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto font-mono">
                        {violation.nodes[0].html}
                    </code>

                    {isExpanded && violation.nodes.slice(1).map((node: any, idx: number) => (
                        <div key={idx} className="mt-2 animate-in fade-in slide-in-from-top-1">
                            {node.filePath && (
                                <p className="text-xs text-purple-600 font-medium mb-1">
                                    📍 {node.filePath}
                                    {node.line && `:${node.line}`}
                                    {node.column && `:${node.column}`}
                                </p>
                            )}
                            <code className="block bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto font-mono">
                                {node.html}
                            </code>
                        </div>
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

function ChecklistItem({ item, categoryId, checklistState, automatedResults, violations, toggleItem, isEnScan }: any) {
    const [isExpanded, setIsExpanded] = useState(false);
    const isChecked = checklistState[categoryId]?.items?.[item.id] || false;
    const verification = checklistState[categoryId]?.verifications?.[item.id];
    const autoResult = automatedResults[item.id];

    // Find related violations (AI Evidence) using the HEURISTIC_MAPPING
    const relatedHeuristics = HEURISTIC_MAPPING[item.id] || [];
    const evidence = violations?.filter((v: any) => relatedHeuristics.includes(v.id));
    const hasEvidence = evidence && evidence.length > 0;
    const issue = hasEvidence ? evidence[0] : null;

    return (
        <div key={item.id} className={cn(
            "p-4 transition-all border-b last:border-0 border-gray-100",
            isChecked ? "bg-green-50/30" : "hover:bg-gray-50/80"
        )}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h4 className={cn("font-medium text-sm", isChecked ? "text-green-900" : "text-gray-900")}>
                            {item.label}
                        </h4>

                        {/* Regulatory Clause Badge */}
                        {(item as any).wcagId && (item as any).wcagId !== 'N/A' && (
                            <span className="text-[10px] uppercase font-bold text-gray-500 px-1.5 py-0.5 bg-gray-100 rounded border border-gray-200 whitespace-nowrap">
                                {isEnScan ? `EN 9.${(item as any).wcagId}` : `WCAG ${(item as any).wcagId}`}
                            </span>
                        )}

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
                        {isChecked && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full border border-green-200">
                                <CheckCircle2 className="w-3 h-3" />
                                Verified
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-gray-500 mb-2">{item.description}</p>

                    {/* AI Insight Section */}
                    {hasEvidence && issue && (
                        <div className="mb-3 p-3 bg-blue-50 border border-blue-100 rounded-lg animate-in fade-in slide-in-from-top-1">
                            <div className="flex items-center gap-2 text-blue-700 font-semibold text-xs uppercase tracking-wide mb-2">
                                <Bot className="w-3 h-3" />
                                AI Insight
                            </div>

                            {/* Issue Description */}
                            <div className="text-sm font-medium text-blue-900 mb-2">
                                {issue.help || issue.description}
                            </div>

                            {/* Remediation / Failure Summary */}
                            {issue.failureSummary && (
                                <div className="mb-3 text-xs text-blue-800 bg-blue-100/50 p-2 rounded border border-blue-200">
                                    <span className="font-semibold block mb-1">Suggested Fix:</span>
                                    {issue.failureSummary.replace('Fix any of the following:', '').trim()}
                                </div>
                            )}

                            <div className="text-xs text-blue-900 mb-2">
                                Identified <strong>{issue.nodes?.length} potential {issue.nodes?.length === 1 ? 'issue' : 'issues'}</strong> to verify:
                            </div>
                            <div className="space-y-1">
                                {(isExpanded ? issue.nodes : issue.nodes?.slice(0, 2))?.map((node: any, idx: number) => (
                                    <code key={idx} className="block text-xs bg-white border border-blue-200 p-1.5 rounded text-blue-800 font-mono overflow-x-auto w-full whitespace-nowrap">
                                        {node.html || node.target?.[0] || 'Unknown element'}
                                    </code>
                                ))}

                                {(issue.nodes?.length || 0) > 2 && (
                                    <button
                                        onClick={() => setIsExpanded(!isExpanded)}
                                        className="text-xs text-blue-600 block pt-1 font-medium hover:underline focus:outline-none text-left"
                                        type="button"
                                    >
                                        {isExpanded
                                            ? `Show less`
                                            : `+ ${(issue.nodes?.length || 0) - 2} more instances...`
                                        }
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Verification Guidance (How to check) */}
                    {((item as any).guidance && !isChecked) && (
                        <div className="mb-3 p-3 bg-indigo-50 border border-indigo-100 rounded-lg animate-in fade-in slide-in-from-top-1">
                            <div className="flex items-center gap-2 text-indigo-700 font-semibold text-xs uppercase tracking-wide mb-1">
                                <CheckCircle2 className="w-3 h-3" />
                                How to Verify
                            </div>
                            <p className="text-sm text-indigo-900/80 leading-relaxed">
                                {(item as any).guidance}
                            </p>
                        </div>
                    )}

                    {/* Automated Details */}
                    {autoResult && autoResult.status !== 'pass' && autoResult.details && (
                        <p className="text-xs text-amber-600 italic">
                            Note: {autoResult.details}
                        </p>
                    )}

                    {/* Verification Metadata */}
                    {isChecked && verification && (
                        <p className="text-xs text-green-600 flex items-center gap-1 mt-2">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified by <strong>You</strong> on {new Date(verification.verifiedAt).toLocaleDateString()}
                        </p>
                    )}
                </div>

                <button
                    onClick={() => toggleItem(categoryId, item.id)}
                    className={cn(
                        "flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-200",
                        isChecked
                            ? "bg-green-600 border-green-600 text-white shadow-sm scale-110"
                            : "bg-white border-gray-300 text-gray-300 hover:border-green-400 hover:text-green-400 hover:scale-105"
                    )}
                    title={isChecked ? "Unverify" : "Mark as Verified"}
                >
                    <CheckCircle2 className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}

export function ScanResultModal({ isOpen, onClose, scanResult }: ScanResultModalProps) {
    const [activeTab, setActiveTab] = useState<'issues' | 'checklist' | 'fixes'>('issues');

    // Checklist state
    const [checklistState, setChecklistState] = useState<ChecklistState>(getInitialChecklistState);
    const [checklistLoading, setChecklistLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [runningAutoTests, setRunningAutoTests] = useState(false);
    const [automatedResults, setAutomatedResults] = useState<AutomatedResults>({});
    const [autoTestScore, setAutoTestScore] = useState<number | null>(null);

    // AI Fixes state
    const [fixes, setFixes] = useState<Record<string, any>>({});
    const [generatingFixIds, setGeneratingFixIds] = useState<Set<string>>(new Set());
    const [fixQueue, setFixQueue] = useState<any[]>([]);
    const [processingQueue, setProcessingQueue] = useState(false);
    const [fixError, setFixError] = useState<string | null>(null);

    // Filter state
    const [severityFilter, setSeverityFilter] = useState<string>('all');
    const [levelFilter, setLevelFilter] = useState<string>('all');
    const [standardFilter, setStandardFilter] = useState<string>('all');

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
        setChecklistState((prev) => {
            const currentChecked = prev[categoryId]?.items?.[itemId];
            const newChecked = !currentChecked;

            // Handle verification metadata
            const verifications = { ...(prev[categoryId]?.verifications || {}) };
            if (newChecked) {
                verifications[itemId] = {
                    verifiedAt: new Date().toISOString(),
                    verifiedBy: 'You'
                };
            } else {
                delete verifications[itemId];
            }

            return {
                ...prev,
                [categoryId]: {
                    ...prev[categoryId],
                    items: {
                        ...prev[categoryId]?.items,
                        [itemId]: newChecked,
                    },
                    verifications
                },
            };
        });
    };

    // Process Queue Effect
    useEffect(() => {
        if (processingQueue || fixQueue.length === 0) return;

        const processItem = async () => {
            setProcessingQueue(true);

            // Batching: Take up to 3 items from the queue to maximize server-side batching efficiency
            // This reduces the number of HTTP requests and leverages the server's batch processing.
            const BATCH_SIZE = 3;
            const batch = fixQueue.slice(0, BATCH_SIZE);
            const batchIds = new Set(batch.map(v => v.id));

            setFixError(null);

            try {
                const res = await fetch('/api/generate-fix', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        violations: batch.map(violation => ({
                            ...violation,
                            nodes: violation.nodes ? violation.nodes.slice(0, 5) : [] // Send only top 5 instances
                        })),
                        pageUrl: scanResult?.targetUrl
                    }),
                    signal: AbortSignal.timeout(300000) // 5 minute timeout to accommodate server-side rate limit backoff
                });

                if (res.ok) {
                    const data = await res.json();

                    if (data.fixes && Array.isArray(data.fixes)) {
                        setFixes(prev => {
                            const next = { ...prev };
                            data.fixes.forEach((fix: any) => {
                                if (fix && fix.id) {
                                    next[fix.id] = fix;
                                }
                            });
                            return next;
                        });
                    }
                } else {
                    console.error('Failed to generate fix for batch');
                }
            } catch (err) {
                console.error('Error generating fix:', err);
            } finally {
                // Stop spinning for these items
                setGeneratingFixIds(prev => {
                    const next = new Set(prev);
                    batchIds.forEach(id => next.delete(id));
                    return next;
                });

                // Wait 4000ms before processing next batch to respect rate limits
                await new Promise(resolve => setTimeout(resolve, 4000));

                // Remove processed items from queue
                setFixQueue(prev => prev.slice(batch.length));
                setProcessingQueue(false);
            }
        };

        processItem();
    }, [fixQueue, processingQueue, scanResult?.targetUrl]);

    const generateSingleFix = (violation: any) => {
        if (generatingFixIds.has(violation.id) || fixQueue.some(v => v.id === violation.id)) return;

        // Add to generating ID immediately so spinner shows
        setGeneratingFixIds(prev => new Set(prev).add(violation.id));
        // Add to queue
        setFixQueue(prev => [...prev, violation]);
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
                        Audit Checklist
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">
                            {checklistProgress}% Done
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
                                            onClick={() => setActiveTab('fixes')}
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                        >
                                            <Wand2 className="w-4 h-4" />
                                            Generate AI Fixes
                                        </button>
                                    </div>

                                    {/* Filtering Controls */}
                                    <div className="flex flex-wrap gap-3 mb-6 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filter By:</span>
                                        </div>
                                        <select
                                            value={severityFilter}
                                            onChange={(e) => setSeverityFilter(e.target.value)}
                                            className="px-3 py-1.5 border border-gray-200 rounded-md text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
                                        >
                                            <option value="all">All Severities</option>
                                            <option value="critical">Critical Only</option>
                                            <option value="serious">Serious Only</option>
                                            <option value="moderate">Moderate Only</option>
                                            <option value="minor">Minor Only</option>
                                        </select>

                                        <select
                                            value={levelFilter}
                                            onChange={(e) => setLevelFilter(e.target.value)}
                                            className="px-3 py-1.5 border border-gray-200 rounded-md text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
                                        >
                                            <option value="all">All WCAG Levels</option>
                                            <option value="A">Level A</option>
                                            <option value="AA">Level AA</option>
                                            <option value="AAA">Level AAA</option>
                                        </select>

                                        <select
                                            value={standardFilter}
                                            onChange={(e) => setStandardFilter(e.target.value)}
                                            className="px-3 py-1.5 border border-gray-200 rounded-md text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors"
                                        >
                                            <option value="all">All Standards</option>
                                            <option value="en">EN 301 549 Only</option>
                                            <option value="wcag">WCAG Only</option>
                                        </select>

                                        {(severityFilter !== 'all' || levelFilter !== 'all' || standardFilter !== 'all') && (
                                            <button
                                                onClick={() => { setSeverityFilter('all'); setLevelFilter('all'); setStandardFilter('all'); }}
                                                className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2"
                                            >
                                                Reset Filters
                                            </button>
                                        )}
                                    </div>

                                    {/* Sort and Filter violations */}
                                    {[...violations]
                                        .filter((v: any) => severityFilter === 'all' || v.impact === severityFilter)
                                        .filter((v: any) => levelFilter === 'all' || v.wcagLevel === levelFilter)
                                        .filter((v: any) => {
                                            if (standardFilter === 'en') return !!v.enClause;
                                            if (standardFilter === 'wcag') return v.wcagCriteria && v.wcagCriteria.length > 0;
                                            return true;
                                        })
                                        .sort((a: any, b: any) => {
                                            const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
                                            const scoreA = impactOrder[a.impact as keyof typeof impactOrder] ?? 4;
                                            const scoreB = impactOrder[b.impact as keyof typeof impactOrder] ?? 4;
                                            return scoreA - scoreB;
                                        }).map((violation: any, index: number) => (
                                            <ViolationCard
                                                key={`${violation.id}-${index}`}
                                                violation={violation}
                                                index={index}
                                                isEuScan={isEnScan}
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
                                        <div className="flex items-center gap-2">
                                            <p className={cn("font-medium", scanResult.targetUrl ? "text-blue-900" : "text-gray-700")}>
                                                {scanResult.targetUrl
                                                    ? (autoTestScore !== null
                                                        ? `Automated Audit Complete:`
                                                        : 'Run automated audit')
                                                    : "Automated analysis unavailable for Repo scans"}
                                            </p>
                                            {/* Tooltip removed as score is hidden */}
                                        </div>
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
                                                {category.items.map((item) => (
                                                    <ChecklistItem
                                                        key={item.id}
                                                        item={item}
                                                        categoryId={category.id}
                                                        checklistState={checklistState}
                                                        automatedResults={automatedResults}
                                                        violations={violations}
                                                        toggleItem={toggleItem}
                                                        isEnScan={isEnScan}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Additional EN 301 549 Checks */}
                            {(() => {
                                const euClauses = scanResult?.reportJson?.en301549?.clauses?.filter((c: any) =>
                                    (c.status === 'INCONCLUSIVE' || c.status === 'MANUAL_CHECK_REQUIRED' || c.status === 'FAIL') &&
                                    c.id && (c.id.startsWith('5.') || c.id.startsWith('9.') || c.id.startsWith('12.'))
                                ) || [];

                                return euClauses.length > 0 ? (
                                    <div className="mt-8 pt-6 border-t border-gray-200">
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                            <Globe className="w-5 h-5 text-blue-600" />
                                            EN 301 549 Specific Requirements
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-4">
                                            The following clauses require specific manual verification for EU compliance.
                                        </p>

                                        <div className="space-y-4">
                                            {euClauses.map((clause: any) => (
                                                <div key={clause.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white hover:shadow-sm transition-shadow">
                                                    <div className="p-4 flex items-start justify-between gap-4">
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <h4 className="font-semibold text-slate-900">Clause {clause.id}: {clause.title}</h4>
                                                                <span className={cn(
                                                                    "text-xs px-2 py-0.5 rounded-full font-bold border",
                                                                    clause.status === 'FAIL' ? "bg-red-100 text-red-700 border-red-200" :
                                                                        "bg-amber-100 text-amber-700 border-amber-200"
                                                                )}>
                                                                    {clause.status === 'FAIL' ? 'Issue Found' : 'Manual Check Needed'}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-slate-600">{clause.description}</p>

                                                            {clause.reasons && clause.reasons.length > 0 && (
                                                                <div className="mt-2 text-xs text-red-600 font-medium">
                                                                    {clause.reasons[0]}
                                                                </div>
                                                            )}

                                                            {/* Manual Guidance */}
                                                            {clause.manualCheckGuidance && (
                                                                <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm border border-blue-100 text-blue-800">
                                                                    <div className="flex items-start gap-2">
                                                                        <div className="mt-0.5 font-bold text-blue-900 shrink-0">How to Test:</div>
                                                                        <div>{clause.manualCheckGuidance}</div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : null;
                            })()}
                        </div>
                    )}

                    {/* AI Fixes Tab */}
                    {activeTab === 'fixes' && (
                        <div className="p-6">
                            {violations.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Wand2 className="w-8 h-8 text-blue-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Violations Found</h3>
                                    <p className="text-gray-500 max-w-md mx-auto mb-4">
                                        There are no violations to generate fixes for.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
                                        {violations.length} Potential {violations.length === 1 ? 'Fix' : 'Fixes'} Available
                                    </h3>
                                    {violations.map((violation: any, index: number) => {
                                        const fix = fixes[violation.id];
                                        const isGenerating = generatingFixIds.has(violation.id);
                                        const euClauseId = isEnScan ? getEnClauseForRule(violation.id) : null;

                                        return (
                                            <div key={index} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                                                <div className="flex items-start justify-between gap-4 mb-3">
                                                    <div>
                                                        <h4 className="font-mono text-sm font-semibold text-gray-900">
                                                            {euClauseId ? (
                                                                <div className="flex items-center gap-2">
                                                                    <span>EN {euClauseId}</span>
                                                                    <span className="text-xs font-normal text-gray-500 px-1.5 py-0.5 bg-gray-100 rounded border border-gray-200">
                                                                        {violation.id}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                violation.id
                                                            )}
                                                        </h4>
                                                        <p className="text-sm text-gray-600 mt-1">{violation.help}</p>
                                                    </div>
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-xs font-bold border",
                                                        impactBadgeColors[violation.impact as keyof typeof impactBadgeColors] || impactBadgeColors.minor
                                                    )}>
                                                        {violation.impact?.charAt(0).toUpperCase() + violation.impact?.slice(1)}
                                                    </span>
                                                </div>

                                                {fix ? (
                                                    <div className="animate-in fade-in slide-in-from-top-2">
                                                        <div className="p-3 bg-green-50 rounded-lg border border-green-100 mb-3">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Wand2 className="w-4 h-4 text-green-600" />
                                                                <span className="text-sm font-semibold text-green-800">AI Suggested Fix</span>
                                                            </div>
                                                            <div className="mb-3">
                                                                <p className="text-sm text-gray-800 font-medium mb-1">
                                                                    {fix.fix?.generalExplanation?.issueDescription || fix.fix?.explanation}
                                                                </p>
                                                                <p className="text-xs text-gray-500">
                                                                    {fix.fix?.generalExplanation?.whyItMatters}
                                                                </p>
                                                            </div>

                                                            {fix.fix?.changes?.map((change: any, i: number) => (
                                                                <div key={i} className="mb-4 last:mb-0">
                                                                    {fix.fix.changes.length > 1 && (
                                                                        <div className="text-xs font-semibold text-gray-500 mb-1 flex items-center gap-2">
                                                                            <span>Instance {i + 1}</span>
                                                                            <span className="w-1 h-1 rounded-full bg-gray-300" />
                                                                            <span className="font-mono text-gray-400">Line {change.instanceIndex + 1}</span>
                                                                        </div>
                                                                    )}

                                                                    <div className="relative group">
                                                                        <code className="block bg-white border border-green-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto font-mono whitespace-pre-wrap">
                                                                            {change.suggestedCode}
                                                                        </code>
                                                                    </div>
                                                                    {change.explanation && (
                                                                        <p className="text-xs text-green-700 mt-1 italic">
                                                                            {change.explanation}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ))}

                                                            {/* Fallback for old/flat structure if needed */}
                                                            {fix.fix?.suggestedCode && !fix.fix?.changes && (
                                                                <div className="relative group">
                                                                    <code className="block bg-white border border-green-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto font-mono whitespace-pre-wrap">
                                                                        {fix.fix.suggestedCode}
                                                                    </code>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="mt-4 flex justify-end">
                                                        <button
                                                            onClick={() => generateSingleFix(violation)}
                                                            disabled={isGenerating || fixQueue.some(v => v.id === violation.id)}
                                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            {isGenerating ? (
                                                                <>
                                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                    {fixQueue.some(v => v.id === violation.id) && fixQueue[0].id !== violation.id
                                                                        ? 'Queued...'
                                                                        : 'Generating...'}
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Wand2 className="w-3.5 h-3.5" />
                                                                    Generate Fix
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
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
