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

export function ScanErrorDetails({ violations }: ScanErrorDetailsProps) {
    if (!violations || violations.length === 0) {
        return (
            <div className="p-8 text-center text-gray-400">
                🎉 No accessibility violations found!
            </div>
        );
    }

    return (
        <div className="bg-muted/30 border-t border-black/5">
            <div className="p-6 space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground mb-4">
                    {violations.length} Accessibility {violations.length === 1 ? 'Violation' : 'Violations'} Found
                </h4>

                {violations.map((violation, index) => (
                    <div
                        key={`${violation.id}-${index}`}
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

                        {/* Failing Element */}
                        {violation.nodes && violation.nodes.length > 0 && (
                            <div>
                                <p className="text-xs text-muted-foreground font-medium mb-2 uppercase tracking-wide">Failing Element:</p>
                                <code className="block bg-muted/50 border border-black/5 rounded-lg p-3 text-xs text-foreground overflow-x-auto font-mono">
                                    {violation.nodes[0].html}
                                </code>
                                {violation.nodes.length > 1 && (
                                    <p className="text-xs text-muted-foreground mt-2 font-medium">
                                        + {violation.nodes.length - 1} more {violation.nodes.length - 1 === 1 ? 'instance' : 'instances'}
                                    </p>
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
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
