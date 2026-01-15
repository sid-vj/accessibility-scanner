'use client';

import React, { useState } from 'react';
import { ScanErrorDetails } from './ScanErrorDetails';
import { FixSuggestionModal } from './FixSuggestionModal';
import { ScanResultModal } from './ScanResultModal';
import { PDFExportButton } from './PDFExportButton';
import { cn } from "@/lib/utils";
import { ChevronDown, AlertCircle, Wand2, ClipboardCheck, ExternalLink } from "lucide-react";

interface ScanResult {
    id: string;
    targetUrl: string | null;
    repoName: string | null;
    scanType: string;
    status: string;
    score: number | null;
    failedComponents: string[];
    reportJson: any;
    customId?: string | null;
    manualChecklist?: { completedAt: Date | null } | null;
    createdAt: Date;
}

interface ScanHistoryTableProps {
    scans: ScanResult[];
    onCancel: (scanId: string) => void;
}

export function ScanHistoryTable({ scans, onCancel }: ScanHistoryTableProps) {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [loadedScans, setLoadedScans] = useState<Record<string, ScanResult>>({});
    const [loadingScans, setLoadingScans] = useState<Record<string, boolean>>({});

    const [selectedViolations, setSelectedViolations] = useState<any[]>([]);
    const [isFixModalOpen, setIsFixModalOpen] = useState(false);

    const [selectedScan, setSelectedScan] = useState<ScanResult | null>(null);
    const [isResultModalOpen, setIsResultModalOpen] = useState(false);

    // Fetch full scan details when expanding a row
    const loadScanDetails = async (scanId: string) => {
        if (loadedScans[scanId] || loadingScans[scanId]) return;

        setLoadingScans(prev => ({ ...prev, [scanId]: true }));
        try {
            const res = await fetch(`/api/scan-status/${scanId}`);
            if (res.ok) {
                const data = await res.json();
                setLoadedScans(prev => ({ ...prev, [scanId]: data }));
            }
        } catch (error) {
            console.error('Failed to load scan details:', error);
        } finally {
            setLoadingScans(prev => ({ ...prev, [scanId]: false }));
        }
    };

    if (scans.length === 0) {
        return (
            <div className="glass-card rounded-xl overflow-hidden p-12 text-center">
                <p className="text-gray-500">No scans yet. Start by scanning a website above.</p>
            </div>
        );
    }

    const toggleRow = async (id: string) => {
        if (expandedRow === id) {
            setExpandedRow(null);
        } else {
            setExpandedRow(id);
            // Load full scan details if not already loaded
            await loadScanDetails(id);
        }
    };

    const openFixModal = (violations: any[]) => {
        setSelectedViolations(violations);
        setIsFixModalOpen(true);
    };

    const openResultModal = (scan: ScanResult) => {
        setSelectedScan(scan);
        setIsResultModalOpen(true);
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getScoreColor = (score: number | null) => {
        if (score === null) return 'text-gray-400';
        if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
        if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    const getStatusColor = (status: string) => {
        if (status === 'Completed') return 'text-green-700 bg-green-50 border-green-200';
        if (status === 'Failed') return 'text-red-700 bg-red-50 border-red-200';
        return 'text-blue-700 bg-blue-50 border-blue-200';
    };

    return (
        <>
            <div className="glass-card rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-muted/30 border-b border-black/5">
                            <tr>
                                <th className="px-8 py-5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    Target
                                </th>
                                <th className="px-8 py-5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    Score
                                </th>
                                <th className="px-8 py-5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-8 py-5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-8 py-5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    <span className="sr-only">Expand</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {scans.map((scan) => (
                                <React.Fragment key={scan.id}>
                                    <tr
                                        onClick={() => toggleRow(scan.id)}
                                        className={cn(
                                            "cursor-pointer transition-colors hover:bg-muted/30",
                                            expandedRow === scan.id ? "bg-muted/50" : ""
                                        )}
                                    >
                                        <td className="px-8 py-5 text-sm text-foreground max-w-md truncate font-medium">
                                            <div className="flex flex-col">
                                                <span>{scan.repoName || scan.targetUrl || 'Unknown'}</span>
                                                {scan.customId && (
                                                    <span className="text-xs text-muted-foreground font-mono mt-1">
                                                        {scan.customId}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={cn(
                                                "px-3 py-1 rounded-full text-xs font-bold border shadow-sm",
                                                getScoreColor(scan.score)
                                            )}>
                                                {scan.score !== null ? scan.score : '--'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2">
                                                <span className={cn(
                                                    "px-3 py-1 rounded-full text-xs font-medium border shadow-sm",
                                                    getStatusColor(scan.status)
                                                )}>
                                                    {scan.status}
                                                </span>
                                                {scan.status === 'Queued' && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onCancel(scan.id);
                                                        }}
                                                        className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-md border border-transparent hover:border-red-200 transition-colors"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                                {scan.manualChecklist?.completedAt && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium border border-emerald-200">
                                                        <ClipboardCheck className="w-3 h-3" />
                                                        Verified
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-sm text-muted-foreground">
                                            {formatDate(scan.createdAt)}
                                        </td>
                                        <td className="px-8 py-5 text-sm text-muted-foreground">
                                            <ChevronDown className={cn(
                                                "w-5 h-5 transition-transform",
                                                expandedRow === scan.id ? "rotate-180" : ""
                                            )} />
                                        </td>
                                    </tr>
                                    {expandedRow === scan.id && (
                                        <tr>
                                            <td colSpan={5} className="p-0 bg-muted/20 shadow-inner">
                                                {scan.status === 'Failed' ? (
                                                    <div className="p-8 bg-red-50/50 border-l-4 border-red-500">
                                                        <div className="flex items-start gap-4">
                                                            <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                                                            <div className="flex-1">
                                                                <h4 className="text-sm font-semibold text-red-700 mb-2">Scan Failed</h4>
                                                                <div className="text-sm text-gray-600 space-y-2">
                                                                    {scan.failedComponents && scan.failedComponents.length > 0 ? (
                                                                        scan.failedComponents.map((error, idx) => (
                                                                            <p key={idx} className="font-mono text-xs bg-white p-3 rounded-lg border border-red-100 text-red-600 shadow-sm">
                                                                                {error}
                                                                            </p>
                                                                        ))
                                                                    ) : (
                                                                        <p>An unknown error occurred during the scan.</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : loadingScans[scan.id] ? (
                                                    <div className="p-8 flex items-center justify-center">
                                                        <div className="flex items-center gap-3 text-muted-foreground">
                                                            <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                                            <span className="text-sm font-medium">Loading scan details...</span>
                                                        </div>
                                                    </div>
                                                ) : (() => {
                                                    // Use loaded scan data with full reportJson, fallback to original scan
                                                    const fullScan = loadedScans[scan.id] || scan;
                                                    const report = fullScan.reportJson;

                                                    if (!report) {
                                                        return (
                                                            <div className="p-8 text-center text-muted-foreground">
                                                                <p className="text-sm">No report data available for this scan.</p>
                                                            </div>
                                                        );
                                                    }

                                                    let violations = report.violations || [];
                                                    if (report.pages && Array.isArray(report.pages)) {
                                                        violations = report.pages.flatMap((p: any) => p.violations || []);
                                                    }

                                                    return (
                                                        <>
                                                            <div className="p-4 border-b border-black/5 flex justify-end gap-3 bg-white/50 backdrop-blur-sm">
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        openResultModal(fullScan);
                                                                    }}
                                                                    className="flex items-center gap-2 px-5 py-2.5 bg-white border border-black/10 hover:bg-gray-50 text-foreground rounded-xl transition-all shadow-sm text-sm font-semibold"
                                                                >
                                                                    <ClipboardCheck className="w-4 h-4" />
                                                                    View Results
                                                                </button>
                                                                <div onClick={(e) => e.stopPropagation()}>
                                                                    <PDFExportButton scanResult={fullScan} />
                                                                </div>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        openFixModal(violations);
                                                                    }}
                                                                    className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all shadow-lg hover:shadow-primary/25 text-sm font-semibold active:scale-[0.98]"
                                                                >
                                                                    <Wand2 className="w-4 h-4" />
                                                                    Generate AI Fixes
                                                                </button>
                                                            </div>
                                                            <div className="bg-white/50">
                                                                <ScanErrorDetails violations={violations} />
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </td >
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <FixSuggestionModal
                isOpen={isFixModalOpen}
                onClose={() => setIsFixModalOpen(false)}
                violations={selectedViolations}
                pageUrl={selectedScan?.targetUrl || undefined}
            />

            <ScanResultModal
                isOpen={isResultModalOpen}
                onClose={() => setIsResultModalOpen(false)}
                scanResult={selectedScan}
            />
        </>
    );
}
