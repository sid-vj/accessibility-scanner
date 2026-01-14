'use client';

import { useState } from "react";
import { ScanHistoryTable } from "@/components/ScanHistoryTable";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface HistoryClientProps {
    scans: any[];
    totalCount: number;
    pageSize: number;
}

export function HistoryClient({ scans: initialScans, totalCount, pageSize }: HistoryClientProps) {
    const [scans, setScans] = useState(initialScans);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortOrder, setSortOrder] = useState('date-desc');
    const [isLoading, setIsLoading] = useState(false);

    const totalPages = Math.ceil(totalCount / pageSize);

    const handlePageChange = async (page: number) => {
        if (page < 1 || page > totalPages || page === currentPage) return;

        setIsLoading(true);
        try {
            const skip = (page - 1) * pageSize;
            const res = await fetch(`/api/scan-status?skip=${skip}&take=${pageSize}`);
            if (res.ok) {
                const pageScans = await res.json();
                setScans(pageScans);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error('Failed to load page:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Generate page numbers to display
    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        const maxVisible = 5;

        if (totalPages <= maxVisible + 2) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (currentPage > 3) pages.push('...');

            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);

            for (let i = start; i <= end; i++) pages.push(i);

            if (currentPage < totalPages - 2) pages.push('...');
            pages.push(totalPages);
        }
        return pages;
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
                        <span className="text-sm text-muted-foreground">
                            Page {currentPage} of {totalPages} ({totalCount} scans)
                        </span>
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

                <div className={isLoading ? 'opacity-50 pointer-events-none' : ''}>
                    <ScanHistoryTable scans={filteredScans} onCancel={handleCancelScan} />
                </div>

                {/* Google-style Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-4">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1 || isLoading}
                            className="p-2 rounded-lg hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        {getPageNumbers().map((page, idx) => (
                            page === '...' ? (
                                <span key={`ellipsis-${idx}`} className="px-2 text-muted-foreground">...</span>
                            ) : (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page as number)}
                                    disabled={isLoading}
                                    className={`min-w-[40px] h-10 rounded-lg font-medium transition-colors ${currentPage === page
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-muted text-foreground'
                                        }`}
                                >
                                    {page}
                                </button>
                            )
                        ))}

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages || isLoading}
                            className="p-2 rounded-lg hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}


