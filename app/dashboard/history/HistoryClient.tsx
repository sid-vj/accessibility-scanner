'use client';

import { useState } from "react";
import { ScanHistoryTable } from "@/components/ScanHistoryTable";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function HistoryClient({ scans }: { scans: any[] }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortOrder, setSortOrder] = useState('date-desc');

    const filteredScans = scans.filter(scan => {
        const matchesSearch = (
            (scan.repoName && scan.repoName.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (scan.targetUrl && scan.targetUrl.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (scan.customId && scan.customId.toLowerCase().includes(searchQuery.toLowerCase()))
        );
        const matchesStatus = statusFilter === 'all' || scan.status.toLowerCase() === statusFilter.toLowerCase();
        return matchesSearch && matchesStatus;
    }).sort((a, b) => {
        if (sortOrder === 'date-desc') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortOrder === 'date-asc') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (sortOrder === 'score-desc') return (b.score || 0) - (a.score || 0);
        if (sortOrder === 'score-asc') return (a.score || 0) - (b.score || 0);
        return 0;
    });

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                            <ArrowLeft className="w-6 h-6" />
                        </Link>
                        <h1 className="text-2xl font-bold">Scan History</h1>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 bg-gray-900 p-4 rounded-xl border border-gray-800">
                        <input
                            type="text"
                            placeholder="Search by URL, Repo, or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                        />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                        >
                            <option value="all">All Status</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                            <option value="queued">Queued</option>
                        </select>
                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                        >
                            <option value="date-desc">Newest First</option>
                            <option value="date-asc">Oldest First</option>
                            <option value="score-desc">Highest Score</option>
                            <option value="score-asc">Lowest Score</option>
                        </select>
                    </div>
                </div>

                <ScanHistoryTable scans={filteredScans} />
            </div>
        </div>
    );
}
