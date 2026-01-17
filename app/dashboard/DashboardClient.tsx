'use client';

import { useState, useEffect } from "react";
import { ScanProgressCard } from "@/components/ScanProgressCard";
import { ScanHistoryTable } from "@/components/ScanHistoryTable";
import { ProjectCreationModal } from "@/components/ProjectCreationModal";
import { ProjectSummaryCards } from "@/components/ProjectSummaryCards";
import { GitHubStatusCard } from "@/components/GitHubStatusCard";
import { Plus, ChevronDown, Folder, Globe, Github, RefreshCw, X } from "lucide-react";
import { ScanResultModal } from "@/components/ScanResultModal";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useProject } from "@/lib/contexts/ProjectContext";

interface Stats {
    totalScans: number;
    avgScore: number;
    totalIssues: number;
    fixableIssues: number;
}

interface DashboardClientProps {
    scans: any[];
    stats: Stats;
    projects: any[];
    githubConnection: any;
    githubClientId?: string;
    userEmail?: string;
}

export function DashboardClient({ scans, stats, projects: initialProjects, githubConnection, githubClientId, userEmail }: DashboardClientProps) {
    const { projects: contextProjects, selectedProjectId, selectedProject, refreshProjects, setSelectedProjectId } = useProject();

    const handleProjectCreated = async (newProject: any) => {
        await refreshProjects();
        setSelectedProjectId(newProject.id);
    };

    // Use context projects if available, otherwise fallback (though context should be primary)
    const projects = contextProjects.length > 0 ? contextProjects : initialProjects;

    const router = useRouter();
    // Removed local state: projects, selectedProjectId, isProjectModalOpen, isDropdownOpen

    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false); // Kept for empty state button

    const [url, setUrl] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [activeScanId, setActiveScanId] = useState<string | null>(null);
    const [activeScanUrl, setActiveScanUrl] = useState<string>('');

    const [isResultModalOpen, setIsResultModalOpen] = useState(false);
    const [completedScanResult, setCompletedScanResult] = useState<any>(null);
    const [localScans, setLocalScans] = useState(scans);

    // Removed useEffects for local storage and selection init as they are in context

    // Filter scans for selected project
    const projectScans = selectedProjectId
        ? localScans.filter(s => s.projectId === selectedProjectId)
        : [];

    const [scanMode, setScanMode] = useState<'url' | 'repo'>('url');
    const [repositories, setRepositories] = useState<any[]>([]);
    const [selectedRepoId, setSelectedRepoId] = useState('');
    const [selectedRepoName, setSelectedRepoName] = useState('');
    const [selectedStandards, setSelectedStandards] = useState<string[]>([]);

    // Sync standards when project changes
    useEffect(() => {
        if (selectedProject) {
            // @ts-ignore
            setSelectedStandards(selectedProject.standards || ['us-compliance']);
        }
    }, [selectedProject]);

    // Fetch repositories if GitHub is connected
    useEffect(() => {
        if (githubConnection) {
            fetch('/api/github/repos')
                .then(res => res.json())
                .then(data => {
                    if (data.repos) setRepositories(data.repos);
                })
                .catch(err => console.error('Failed to fetch repos', err));
        }
    }, [githubConnection]);

    // Poll for scan completion
    useEffect(() => {
        if (!activeScanId) return;

        let failureCount = 0;
        const MAX_FAILURES = 5;

        const interval = setInterval(async () => {
            try {
                const res = await fetch(`/api/scan-status/${activeScanId}`);

                if (!res.ok) {
                    // Handle HTTP errors silently
                    failureCount++;
                    console.warn(`[DASHBOARD_POLL] Status ${res.status}, failure ${failureCount}/${MAX_FAILURES}`);

                    if (failureCount >= MAX_FAILURES) {
                        console.warn('[DASHBOARD_POLL] Max failures reached, stopping');
                        clearInterval(interval);
                        setActiveScanId(null);
                        setMessage('✗ Lost connection to scan. Please check history.');
                    }
                    return;
                }

                // Reset failure count on success
                failureCount = 0;

                const data = await res.json();
                if (data.status === 'Completed' || data.status === 'Failed' || data.status === 'Cancelled') {
                    clearInterval(interval);
                    setActiveScanId(null);

                    // Update local scans immediately
                    setLocalScans(prev => {
                        const exists = prev.find(s => s.id === activeScanId);
                        if (exists) {
                            return prev.map(s => s.id === activeScanId ? data : s);
                        }
                        return [data, ...prev];
                    });

                    if (data.status === 'Completed') {
                        setMessage('✓ Scan completed successfully!');
                        setCompletedScanResult(data);
                        setIsResultModalOpen(true);
                    } else if (data.status === 'Cancelled') {
                        setMessage('✓ Scan cancelled.');
                    } else {
                        setMessage('✗ Scan failed.');
                    }
                }
            } catch (error) {
                // Network errors - handle silently
                failureCount++;
                console.warn('[DASHBOARD_POLL] Network error:', error);

                if (failureCount >= MAX_FAILURES) {
                    clearInterval(interval);
                    setActiveScanId(null);
                }
            }
        }, 4000); // Poll every 4 seconds to reduce rate limiting

        return () => clearInterval(interval);
    }, [activeScanId]);

    // Removed handleProjectCreated as global selector handles it or context refreshes

    const handleRepoScan = async () => {
        if (!selectedRepoId) return;

        setIsLoading(true);
        setMessage('');

        try {
            const res = await fetch('/api/scan-repo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    repositoryId: selectedRepoId,
                    repoName: selectedRepoName,
                    standards: selectedStandards
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setMessage('✓ Repo Scan queued successfully!');
                setActiveScanId(data.scanId);
                setActiveScanUrl(`https://github.com/${selectedRepoName}`);

                // Switch to the project if it's different (e.g. newly created)
                if (data.projectId !== selectedProjectId) {
                    await refreshProjects();
                    setSelectedProjectId(data.projectId);
                }

                // Add queued scan to local state
                const newScan = {
                    id: data.scanId,
                    repoName: selectedRepoName,
                    projectId: data.projectId, // Use returned projectId as it might be new
                    status: 'Queued',
                    createdAt: new Date(),
                    score: null,
                    failedComponents: [],
                    reportJson: null,
                    scanType: 'REPO'
                };
                setLocalScans(prev => [newScan, ...prev]);
            } else {
                const errorData = await res.json().catch(() => ({}));
                setMessage(`✗ ${errorData.error || 'Failed to queue Repo scan.'}`);
            }
        } catch (error) {
            setMessage('✗ Error starting Repo scan.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUrlScan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProjectId) {
            setMessage('Please select or create a project first.');
            return;
        }

        setIsLoading(true);
        setMessage('');

        try {
            const res = await fetch('/api/scan-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    url,
                    projectId: selectedProjectId,
                    standards: selectedStandards
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setMessage('✓ URL Scan queued successfully!');
                setActiveScanId(data.scanId);
                setActiveScanUrl(url);

                // Add queued scan to local state
                const newScan = {
                    id: data.scanId,
                    targetUrl: url,
                    projectId: selectedProjectId,
                    status: 'Queued',
                    createdAt: new Date(),
                    score: null,
                    failedComponents: [],
                    reportJson: null,
                    scanType: 'URL'
                };
                setLocalScans(prev => [newScan, ...prev]);

                setUrl('');
            } else {
                const errorData = await res.json().catch(() => ({}));
                setMessage(`✗ ${errorData.error || 'Failed to queue URL scan.'}`);
            }
        } catch (error) {
            setMessage('✗ Error starting URL scan.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancelScan = async (scanId: string) => {
        try {
            const res = await fetch(`/api/scan-cancel/${scanId}`, {
                method: 'POST',
            });

            if (res.ok) {
                setMessage('✓ Scan cancelled successfully.');
                // Update local status immediately
                setLocalScans(prev => prev.map(s =>
                    s.id === scanId ? { ...s, status: 'Cancelled' } : s
                ));

                // If the cancelled scan is the currently active one, stop polling/showing progress
                if (activeScanId === scanId) {
                    setActiveScanId(null);
                }
            } else {
                setMessage('✗ Failed to cancel scan.');
            }
        } catch (error) {
            setMessage('✗ Error cancelling scan.');
        }
    };

    return (
        <div className="min-h-screen pb-12">
            {/* Removed Project Header (sub-header) entirely */}

            <main className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Message Banner */}
                {message && (
                    <div className={cn(
                        "p-4 rounded-xl border text-sm font-medium animate-in fade-in slide-in-from-top-2 flex items-center justify-between shadow-sm",
                        message.startsWith('✓')
                            ? "bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400"
                            : "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400"
                    )}>
                        <div className="flex items-center gap-2">
                            <span>{message}</span>
                        </div>
                        <button
                            onClick={() => setMessage('')}
                            className="p-1 hover:bg-black/5 rounded-lg transition-colors"
                            aria-label="Dismiss message"
                        >
                            <X className="w-4 h-4 opacity-70 hover:opacity-100" />
                        </button>
                    </div>
                )}

                {projects.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="glass-card rounded-2xl p-12 max-w-lg mx-auto">
                            <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Folder className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold text-foreground mb-4">No Projects Yet</h2>
                            <p className="text-muted-foreground mb-8">Create your first project to start scanning websites for accessibility issues.</p>
                            <button
                                onClick={() => setIsProjectModalOpen(true)}
                                className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full font-medium transition-all shadow-sm hover:shadow-md flex items-center gap-2 mx-auto"
                            >
                                <Plus className="w-5 h-5" /> Create Project
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Project Summary Cards */}
                        <ProjectSummaryCards latestScan={projectScans[0]} />

                        {/* GitHub Status Card */}
                        <GitHubStatusCard connection={githubConnection} githubClientId={githubClientId} />

                        {/* Scan Progress Card */}
                        {activeScanId && (
                            <ScanProgressCard
                                scanId={activeScanId}
                                targetUrl={activeScanUrl}
                                onComplete={() => setActiveScanId(null)}
                            />
                        )}

                        {/* Scan Panel */}
                        <div className="glass-card rounded-2xl p-8 border-0 shadow-sm">
                            <div className="max-w-4xl mx-auto">
                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                                    <div>
                                        <h2 className="text-2xl font-semibold text-foreground tracking-tight">Start New Scan</h2>
                                        <p className="text-muted-foreground text-sm mt-1">Configure your scan settings and target.</p>
                                    </div>

                                    {githubConnection && (
                                        <div className="flex bg-muted p-1 rounded-full border border-border/50">
                                            <button
                                                onClick={() => setScanMode('url')}
                                                className={cn(
                                                    "px-6 py-2 rounded-full text-sm font-medium transition-all duration-200",
                                                    scanMode === 'url'
                                                        ? "bg-white text-foreground shadow-sm"
                                                        : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                Scan URL
                                            </button>
                                            <button
                                                onClick={() => setScanMode('repo')}
                                                className={cn(
                                                    "px-6 py-2 rounded-full text-sm font-medium transition-all duration-200",
                                                    scanMode === 'repo'
                                                        ? "bg-white text-foreground shadow-sm"
                                                        : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                Scan Repository
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="mb-8">
                                    <label className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                                        <Globe className="w-4 h-4 text-primary" />
                                        Compliance Standards
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {[
                                            { id: 'us-compliance', label: 'US Compliance Readiness', desc: 'WCAG 2.1, 2.2 & Section 508 (ADA/508)', required: false },
                                            { id: 'eu-compliance', label: 'EU Readiness', desc: 'EN 301 549 & WCAG 2.1 (EAA)', required: false },
                                        ].map((std) => (
                                            <label
                                                key={std.id}
                                                className={cn(
                                                    "relative flex flex-col p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md",
                                                    selectedStandards.includes(std.id)
                                                        ? "bg-primary/5 border-primary/20 ring-1 ring-primary/20"
                                                        : "bg-white border-black/5 hover:border-primary/30 hover:bg-white"
                                                )}
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <span className={cn(
                                                        "font-semibold text-sm",
                                                        selectedStandards.includes(std.id) ? "text-primary" : "text-foreground"
                                                    )}>{std.label}</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedStandards.includes(std.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                // Toggle logic: If they pick US, maybe uncheck EU? Or allow both?
                                                                // User said "instead of separate buttons", suggesting distinct choices. 
                                                                // But usually compliance is multiselect. Let's allow multiselect but distinct bundles.
                                                                // Actually, to keep it simple and avoid logic clashes, let's just append.
                                                                setSelectedStandards([...selectedStandards, std.id]);
                                                            } else {
                                                                setSelectedStandards(selectedStandards.filter(s => s !== std.id));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                                                    />
                                                </div>
                                                <span className="text-xs text-muted-foreground leading-relaxed">
                                                    {std.desc}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-white/50 rounded-2xl p-2 border border-black/5 shadow-sm backdrop-blur-sm">
                                    {scanMode === 'repo' && githubConnection ? (
                                        <div className="flex flex-col md:flex-row gap-3 p-2">
                                            <div className="relative flex-1 group">
                                                <select
                                                    value={selectedRepoId}
                                                    onChange={(e) => {
                                                        setSelectedRepoId(e.target.value);
                                                        const repo = repositories.find(r => r.id === e.target.value);
                                                        if (repo) setSelectedRepoName(repo.name);
                                                    }}
                                                    className="w-full pl-5 pr-10 py-4 bg-white border border-black/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 text-foreground appearance-none transition-all font-medium shadow-sm group-hover:border-black/10"
                                                >
                                                    <option value="">Select a repository...</option>
                                                    {repositories.map((repo: any) => (
                                                        <option key={repo.id} value={repo.id}>
                                                            {repo.name} {repo.private ? '(Private)' : ''}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                                            </div>

                                            <button
                                                onClick={handleRepoScan}
                                                disabled={isLoading || !selectedRepoId}
                                                className="px-8 py-4 bg-primary hover:bg-primary/90 disabled:bg-primary/50 disabled:cursor-not-allowed text-primary-foreground font-semibold rounded-xl transition-all shadow-lg hover:shadow-primary/25 flex items-center justify-center gap-2 min-w-[200px] active:scale-[0.98]"
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                                        Scanning...
                                                    </>
                                                ) : (
                                                    <>
                                                        Scan Repository
                                                        <div className="bg-white/20 p-1 rounded-md">
                                                            <ChevronDown className="w-3 h-3 -rotate-90" />
                                                        </div>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleUrlScan} className="flex flex-col md:flex-row gap-3 p-2">
                                            <div className="flex-1 relative group">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                    <Globe className="h-5 w-5 text-muted-foreground/50 group-focus-within:text-primary/50 transition-colors" />
                                                </div>
                                                <input
                                                    type="url"
                                                    placeholder="https://example.com"
                                                    value={url}
                                                    onChange={(e) => setUrl(e.target.value)}
                                                    required
                                                    className="w-full pl-12 pr-4 py-4 bg-white border border-black/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 placeholder-muted-foreground/50 text-foreground transition-all font-medium shadow-sm group-hover:border-black/10"
                                                />
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={isLoading}
                                                className="px-8 py-4 bg-primary hover:bg-primary/90 disabled:bg-primary/50 disabled:cursor-not-allowed text-primary-foreground font-semibold rounded-xl transition-all shadow-lg hover:shadow-primary/25 flex items-center justify-center gap-2 min-w-[200px] active:scale-[0.98]"
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                                        Scanning...
                                                    </>
                                                ) : (
                                                    <>
                                                        Scan URL
                                                        <div className="bg-white/20 p-1 rounded-md">
                                                            <ChevronDown className="w-3 h-3 -rotate-90" />
                                                        </div>
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    )}
                                </div>

                                {scanMode === 'repo' && githubConnection && (
                                    <p className="text-xs text-muted-foreground text-center mt-4">
                                        A new project will be automatically created if one doesn't exist for this repository.
                                    </p>
                                )}

                                {!githubConnection && scanMode === 'url' && (
                                    <div className="flex items-center justify-center mt-6">
                                        <button
                                            onClick={() => document.querySelector('.github-card')?.scrollIntoView({ behavior: 'smooth' })}
                                            className="text-sm text-primary hover:text-primary/80 font-medium transition-colors flex items-center gap-1.5 px-4 py-2 rounded-full hover:bg-primary/5"
                                        >
                                            <Github className="w-4 h-4" /> Connect GitHub for repository scanning
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Scan History Table */}
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold text-[#1D1D1F]">Recent Scans</h2>
                            <a href="/dashboard/history" className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors">
                                View All History →
                            </a>
                        </div>
                        <ScanHistoryTable scans={projectScans.slice(0, 5)} onCancel={handleCancelScan} />
                    </>
                )}
            </main>

            <ProjectCreationModal
                isOpen={isProjectModalOpen}
                onClose={() => setIsProjectModalOpen(false)}
                onProjectCreated={handleProjectCreated}
            />

            <ScanResultModal
                isOpen={isResultModalOpen}
                onClose={() => {
                    setIsResultModalOpen(false);
                }}
                scanResult={completedScanResult}
            />
        </div>
    );
}
