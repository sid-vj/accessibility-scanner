'use client';

import { useState, useEffect } from "react";
import { ScanProgressCard } from "@/components/ScanProgressCard";
import { ScanHistoryTable } from "@/components/ScanHistoryTable";
import { ProjectCreationModal } from "@/components/ProjectCreationModal";
import { ProjectSummaryCards } from "@/components/ProjectSummaryCards";
import { GitHubStatusCard } from "@/components/GitHubStatusCard";
import { Plus, ChevronDown, Folder, Globe, Github, RefreshCw } from "lucide-react";
import { ScanResultModal } from "@/components/ScanResultModal";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { isAdminEmail } from "@/lib/plans";
import Link from "next/link";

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
    const isAdmin = isAdminEmail(userEmail);
    const router = useRouter();
    const [projects, setProjects] = useState(initialProjects);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const [url, setUrl] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [activeScanId, setActiveScanId] = useState<string | null>(null);
    const [activeScanUrl, setActiveScanUrl] = useState<string>('');

    const [isResultModalOpen, setIsResultModalOpen] = useState(false);
    const [completedScanResult, setCompletedScanResult] = useState<any>(null);
    const [localScans, setLocalScans] = useState(scans);

    // Initialize selected project
    useEffect(() => {
        if (projects.length > 0 && !selectedProjectId) {
            const savedId = localStorage.getItem('activeProjectId');
            const projectExists = projects.find(p => p.id === savedId);

            if (savedId && projectExists) {
                setSelectedProjectId(savedId);
            } else {
                setSelectedProjectId(projects[0].id);
            }
        }
    }, [projects, selectedProjectId]);

    // Save selected project to localStorage
    useEffect(() => {
        if (selectedProjectId) {
            localStorage.setItem('activeProjectId', selectedProjectId);
        }
    }, [selectedProjectId]);

    const selectedProject = projects.find(p => p.id === selectedProjectId);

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
            setSelectedStandards(selectedProject.standards || ['wcag2a', 'wcag2aa']);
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

        const interval = setInterval(async () => {
            try {
                const res = await fetch(`/api/scan-status/${activeScanId}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.status === 'Completed' || data.status === 'Failed') {
                        setActiveScanId(null);
                        if (data.status === 'Completed') {
                            setMessage('✓ Scan completed successfully!');
                            setCompletedScanResult(data);
                            setIsResultModalOpen(true);
                        } else {
                            setMessage('✗ Scan failed.');
                        }
                    }
                }
            } catch (error) {
                console.error('Error polling scan status:', error);
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [activeScanId]);

    const handleProjectCreated = (newProject: any) => {
        setProjects([newProject, ...projects]);
        setSelectedProjectId(newProject.id);
    };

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
            } else {
                setMessage('✗ Failed to queue Repo scan.');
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
                setUrl('');
            } else {
                setMessage('✗ Failed to queue URL scan.');
            }
        } catch (error) {
            setMessage('✗ Error starting URL scan.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen pb-12">
            {/* Project Header */}
            <div className="glass border-b border-border/40 sticky top-16 z-40">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        {isAdmin && (
                            <Link
                                href="/admin/waitlist"
                                className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors border border-blue-200"
                            >
                                Waitlist Admin
                            </Link>
                        )}
                        <div className="relative">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-2 px-4 py-2 bg-background/50 hover:bg-background/80 rounded-lg transition-all shadow-sm border border-border/50 backdrop-blur-md"
                            >
                                <Folder className="w-4 h-4 text-primary" />
                                <span className="font-medium text-sm text-foreground">
                                    {selectedProject ? selectedProject.name : 'Select Project'}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isDropdownOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-[9998] bg-transparent"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsDropdownOpen(false);
                                        }}
                                    />
                                    <div className="absolute top-full left-0 mt-2 w-64 bg-white/95 backdrop-blur-xl rounded-xl overflow-hidden z-[9999] animate-in fade-in zoom-in-95 duration-200 border border-black/10 shadow-2xl ring-1 ring-black/5">
                                        <div className="p-2 max-h-96 overflow-y-auto">
                                            {projects.map(project => (
                                                <button
                                                    key={project.id}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setSelectedProjectId(project.id);
                                                        setIsDropdownOpen(false);
                                                    }}
                                                    className={cn(
                                                        "w-full text-left px-4 py-2 rounded-lg text-sm transition-colors flex items-center justify-between",
                                                        selectedProjectId === project.id
                                                            ? "bg-primary/10 text-primary"
                                                            : "hover:bg-muted text-foreground"
                                                    )}
                                                >
                                                    <span className="truncate">{project.name}</span>
                                                    {selectedProjectId === project.id && (
                                                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 ml-2" />
                                                    )}
                                                </button>
                                            ))}
                                            <div className="h-px bg-border my-2" />
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setIsDropdownOpen(false);
                                                    setTimeout(() => setIsProjectModalOpen(true), 0);
                                                }}
                                                className="w-full text-left px-4 py-2 rounded-lg text-sm hover:bg-muted text-primary flex items-center gap-2 cursor-pointer font-medium"
                                            >
                                                <Plus className="w-4 h-4" /> Create New Project
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Message Banner */}
                {message && (
                    <div className={cn(
                        "p-4 rounded-xl border text-sm font-medium animate-in fade-in slide-in-from-top-2",
                        message.startsWith('✓')
                            ? "bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400"
                            : "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400"
                    )}>
                        {message}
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
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        {[
                                            { id: 'wcag21', label: 'WCAG 2.1', desc: 'Web Content Accessibility Guidelines 2.1', required: true },
                                            { id: 'wcag22', label: 'WCAG 2.2', desc: 'Latest WCAG Standard (2023)', required: false },
                                            { id: 'section508', label: 'Section 508', desc: 'US Federal Procurement', required: false },
                                        ].map((std) => (
                                            <label
                                                key={std.id}
                                                className={cn(
                                                    "relative flex flex-col p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md",
                                                    std.required
                                                        ? "bg-primary/5 border-primary/20"
                                                        : selectedStandards.includes(std.id)
                                                            ? "bg-primary/5 border-primary/20 ring-1 ring-primary/20"
                                                            : "bg-white border-black/5 hover:border-primary/30 hover:bg-white"
                                                )}
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <span className={cn(
                                                        "font-semibold text-sm",
                                                        (std.required || selectedStandards.includes(std.id)) ? "text-primary" : "text-foreground"
                                                    )}>{std.label}</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={std.required || selectedStandards.includes(std.id)}
                                                        disabled={std.required}
                                                        onChange={(e) => {
                                                            if (std.required) return;
                                                            if (e.target.checked) {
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
                        <ScanHistoryTable scans={projectScans.slice(0, 5)} />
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
                    // Add the completed scan to local state instead of full refresh
                    if (completedScanResult) {
                        setLocalScans(prev => [completedScanResult, ...prev.filter(s => s.id !== completedScanResult.id)]);
                    }
                }}
                scanResult={completedScanResult}
            />
        </div>
    );
}
