'use client';

import { useState } from "react";
import { ScanHistoryTable } from "@/components/ScanHistoryTable";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface HistoryClientProps {
    scans: any[];
    totalCount: number;
    pageSize: number;
}

export function HistoryClient({ scans: initialScans, totalCount, pageSize }: HistoryClientProps) {
    const [scans, setScans] = useState(initialScans);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortOrder, setSortOrder] = useState('date-desc');
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    const hasMore = scans.length < totalCount;

    const handleLoadMore = async () => {
        setIsLoadingMore(true);
        try {
            const res = await fetch(`/api/scan-status?skip=${scans.length}&take=${pageSize}`);
            if (res.ok) {
                const moreScans = await res.json();
                setScans(prev => [...prev, ...moreScans]);
            }
        } catch (error) {
            console.error('Failed to load more scans:', error);
        } finally {
            setIsLoadingMore(false);
        }
    };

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

    const router = useRouter();

    const handleCancelScan = async (scanId: string) => {
        try {
            const response = await fetch(`/api/scan-cancel/${scanId}`, {
                method: 'POST',
            });
            if (response.ok) {
                router.refresh();
            }
        } catch (error) {
            console.error('Failed to cancel scan:', error);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard" className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground">
                                <ArrowLeft className="w-6 h-6" />
                            </Link>
                            <h1 className="text-3xl font-bold tracking-tight">Scan History</h1>
                        </div>
                        <span className="text-sm text-muted-foreground">{scans.length} of {totalCount} scans</span>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 glass-card p-2 rounded-2xl border border-black/5">
                        <input
                            type="text"
                            placeholder="Search by URL, Repo, or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1 px-4 py-3 bg-transparent border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground placeholder-muted-foreground/50 transition-all font-medium"
                        />
                        <div className="w-px bg-black/5 my-2 hidden md:block"></div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-3 bg-transparent border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground font-medium cursor-pointer hover:bg-black/5 transition-colors"
                        >
                            <option value="all">All Status</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                            <option value="queued">Queued</option>
                        </select>
                        <div className="w-px bg-black/5 my-2 hidden md:block"></div>
                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="px-4 py-3 bg-transparent border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground font-medium cursor-pointer hover:bg-black/5 transition-colors"
                        >
                            <option value="date-desc">Newest First</option>
                            <option value="date-asc">Oldest First</option>
                            <option value="score-desc">Highest Score</option>
                            <option value="score-asc">Lowest Score</option>
                        </select>
                    </div>
                </div>

                <ScanHistoryTable scans={filteredScans} onCancel={handleCancelScan} />

                {hasMore && (
                    <div className="flex justify-center pt-4">
                        <button
                            onClick={handleLoadMore}
                            disabled={isLoadingMore}
                            className="px-6 py-3 bg-primary/10 hover:bg-primary/20 text-primary font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {isLoadingMore ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Loading...
                                </>
                            ) : (
                                `Load More (${totalCount - scans.length} remaining)`
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

