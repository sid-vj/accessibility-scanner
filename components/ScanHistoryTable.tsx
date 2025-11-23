'use client';

import React, { useState } from 'react';
import { ScanErrorDetails } from './ScanErrorDetails';
import { FixSuggestionModal } from './FixSuggestionModal';

interface ScanResult {
    id: string;
    targetUrl: string | null;
    scanType: string;
    status: string;
    score: number | null;
    failedComponents: string[];
    reportJson: any;
    createdAt: Date;
}

interface ScanHistoryTableProps {
    scans: ScanResult[];
}

export function ScanHistoryTable({ scans }: ScanHistoryTableProps) {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    const [selectedViolations, setSelectedViolations] = useState<any[]>([]);
    const [isFixModalOpen, setIsFixModalOpen] = useState(false);

    if (scans.length === 0) {
        return (
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-800">
                    <h2 className="text-xl font-semibold">Scan History</h2>
                </div>
                <div className="p-12 text-center text-gray-500">
                    No scans yet. Start by scanning a website above.
                </div>
            </div>
        );
    }

    const toggleRow = (id: string) => {
        setExpandedRow(expandedRow === id ? null : id);
    };

    const openFixModal = (violations: any[]) => {
        setSelectedViolations(violations);
        setIsFixModalOpen(true);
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
        if (score >= 80) return 'text-emerald-400';
        if (score >= 60) return 'text-amber-400';
        return 'text-red-400';
    };

    const getStatusColor = (status: string) => {
        if (status === 'Completed') return 'text-emerald-400 bg-emerald-500/10';
        if (status === 'Failed') return 'text-red-400 bg-red-500/10';
        return 'text-sky-400 bg-sky-500/10';
    };

    return (
        <>
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-800">
                    <h2 className="text-xl font-semibold">Scan History</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-800/50">
                            <tr>
                                <th className="px-8 py-4 text-left text-sm font-medium text-gray-400 uppercase tracking-wider">
                                    Target
                                </th>
                                <th className="px-8 py-4 text-left text-sm font-medium text-gray-400 uppercase tracking-wider">
                                    Score
                                </th>
                                <th className="px-8 py-4 text-left text-sm font-medium text-gray-400 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-8 py-4 text-left text-sm font-medium text-gray-400 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-8 py-4 text-left text-sm font-medium text-gray-400 uppercase tracking-wider">
                                    <span className="sr-only">Expand</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {scans.map((scan) => (
                                <React.Fragment key={scan.id}>
                                    <tr
                                        onClick={() => scan.status === 'Completed' && toggleRow(scan.id)}
                                        className={`${scan.status === 'Completed' ? 'cursor-pointer hover:bg-gray-800/50' : ''
                                            } transition-colors`}
                                    >
                                        <td className="px-8 py-4 text-sm text-gray-100 max-w-md truncate">
                                            {scan.targetUrl || 'Unknown'}
                                        </td>
                                        <td className="px-8 py-4">
                                            <span className={`text-2xl font-bold ${getScoreColor(scan.score)}`}>
                                                {scan.score !== null ? scan.score : '--'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(scan.status)}`}>
                                                {scan.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-4 text-sm text-gray-400">
                                            {formatDate(scan.createdAt)}
                                        </td>
                                        <td className="px-8 py-4 text-sm text-gray-400">
                                            {scan.status === 'Completed' && (
                                                <svg
                                                    className={`w-5 h-5 transition-transform ${expandedRow === scan.id ? 'rotate-180' : ''
                                                        }`}
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            )}
                                        </td>
                                    </tr>
                                    {expandedRow === scan.id && scan.reportJson && (
                                        <tr>
                                            <td colSpan={5} className="p-0 bg-gray-900/30">
                                                <div className="p-4 border-b border-gray-800 flex justify-end bg-gray-900/50">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            openFixModal(scan.reportJson.violations || []);
                                                        }}
                                                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm font-medium"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                        </svg>
                                                        Generate AI Fixes
                                                    </button>
                                                </div>
                                                <ScanErrorDetails violations={scan.reportJson.violations || []} />
                                            </td>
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
            />
        </>
    );
}
