'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

interface Violation {
    id: string;
    impact: 'critical' | 'serious' | 'moderate' | 'minor';
    description: string;
    help: string;
    helpUrl: string;
    nodes: {
        html: string;
        impact: string;
    }[];
}

interface ScanErrorDetailsProps {
    violations: Violation[];
}

const impactColors = {
    critical: 'text-red-500 bg-red-500/10 border-red-500/30',
    serious: 'text-orange-500 bg-orange-500/10 border-orange-500/30',
    moderate: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30',
    minor: 'text-blue-500 bg-blue-500/10 border-blue-500/30',
};

import { getIssueDetails } from '@/lib/accessibility-data';
import { AccessibilityEducation } from './AccessibilityEducation';
import { getEnClauseForRule } from '@/lib/en-301-549-data';
import { WCAG_CRITERIA } from '@/lib/wcag-data';
import { Globe } from 'lucide-react';

// Helper to get WCAG criteria for a rule
function getWcagForRule(ruleId: string): string[] {
    const matchingCriteria = WCAG_CRITERIA.filter(c =>
        c.relatedRules?.includes(ruleId)
    );
    return matchingCriteria.map(c => c.id);
}

function ViolationItem({ violation, index }: { violation: Violation, index: number }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const details = getIssueDetails(violation.id);

    // Get WCAG and EN clause info
    const wcagCriteria = (violation as any).wcagCriteria || getWcagForRule(violation.id);
    const enClause = (violation as any).enClause || getEnClauseForRule(violation.id);
    const wcagLevel = (violation as any).wcagLevel;

    return (
        <div
            className="bg-white border border-black/5 rounded-xl p-5 space-y-3 shadow-sm"
        >
            {/* Header: Rule ID and Impact */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <h5 className="font-mono text-sm font-semibold text-foreground">
                        {violation.id}
                    </h5>
                    <p className="text-sm text-muted-foreground mt-1">
                        {violation.help}
                    </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${impactColors[violation.impact]}`}>
                    {violation.impact.charAt(0).toUpperCase() + violation.impact.slice(1)}
                </span>
            </div>

            {/* WCAG & EN Clause Information */}
            <div className="flex flex-wrap gap-2">
                {/* WCAG Clause Badges */}
                {wcagCriteria && wcagCriteria.length > 0 && (
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-500">WCAG:</span>
                        {wcagCriteria.slice(0, 3).map((criterion: string, idx: number) => (
                            <span key={idx} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded border border-blue-200">
                                {criterion}
                            </span>
                        ))}
                        {wcagCriteria.length > 3 && (
                            <span className="text-xs text-gray-400">+{wcagCriteria.length - 3}</span>
                        )}
                    </div>
                )}

                {/* EN 301 549 Clause Badge */}
                {enClause && (
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-500">EN:</span>
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded border border-purple-200">
                            {enClause}
                        </span>
                    </div>
                )}

                {/* WCAG Level */}
                {wcagLevel && (
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded border border-gray-200">
                        Level {wcagLevel}
                    </span>
                )}
            </div>

            {/* Built-in Educational Content */}
            <AccessibilityEducation details={details} />


            {/* Failing Element */}
            {violation.nodes && violation.nodes.length > 0 && (
                <div>
                    {/* File location for first node */}
                    {(violation.nodes[0] as any).filePath && (
                        <p className="text-xs text-purple-600 font-medium mb-1 flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            {(violation.nodes[0] as any).filePath}
                            {(violation.nodes[0] as any).line && (
                                <span className="text-purple-500">
                                    :{(violation.nodes[0] as any).line}
                                    {(violation.nodes[0] as any).column && `:${(violation.nodes[0] as any).column}`}
                                </span>
                            )}
                        </p>
                    )}
                    <p className="text-xs text-muted-foreground font-medium mb-2 uppercase tracking-wide">Failing Element:</p>
                    <code className="block bg-muted/50 border border-black/5 rounded-lg p-3 text-xs text-foreground overflow-x-auto font-mono">
                        {violation.nodes[0].html}
                    </code>

                    {isExpanded && violation.nodes.slice(1).map((node, i) => (
                        <div key={i} className="mt-2 animate-in fade-in slide-in-from-top-1">
                            {(node as any).filePath && (
                                <p className="text-xs text-purple-600 font-medium mb-1">
                                    📍 {(node as any).filePath}
                                    {(node as any).line && `:${(node as any).line}`}
                                    {(node as any).column && `:${(node as any).column}`}
                                </p>
                            )}
                            <code className="block bg-muted/50 border border-black/5 rounded-lg p-3 text-xs text-foreground overflow-x-auto font-mono">
                                {node.html}
                            </code>
                        </div>
                    ))}

                    {violation.nodes.length > 1 && (
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-xs text-primary hover:text-primary/80 mt-2 font-medium flex items-center gap-1 transition-colors"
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

            {/* Help Link */}
            <div>
                <a
                    href={violation.helpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
                >
                    <span>Learn how to fix this</span>
                    <ExternalLink className="w-3 h-3" />
                </a>
            </div>
        </div>
    );
}

export function ScanErrorDetails({ violations }: ScanErrorDetailsProps) {
    if (!violations || violations.length === 0) {
        return (
            <div className="p-8 text-center text-gray-400">
                🎉 No accessibility violations found!
            </div>
        );
    }

    // Calculate totals
    const totalIssues = violations.reduce((acc, v) => acc + (v.nodes?.length || 0), 0);
    const uniqueIssues = violations.length;

    return (
        <div className="bg-muted/30 border-t border-black/5">
            <div className="p-6 space-y-4">
                <div className="mb-4">
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                        {uniqueIssues} Unique {uniqueIssues === 1 ? 'Violation' : 'Violations'} Found
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                        {totalIssues} Total {totalIssues === 1 ? 'Issue' : 'Issues'} Detected
                    </p>
                </div>

                {/* Sort violations by impact: critical -> serious -> moderate -> minor */}
                {[...violations].sort((a, b) => {
                    const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
                    const scoreA = impactOrder[a.impact as keyof typeof impactOrder] ?? 4;
                    const scoreB = impactOrder[b.impact as keyof typeof impactOrder] ?? 4;
                    return scoreA - scoreB;
                }).map((violation, index) => (
                    <ViolationItem
                        key={`${violation.id}-${index}`}
                        violation={violation}
                        index={index}
                    />
                ))}
            </div>
        </div>
    );
}
