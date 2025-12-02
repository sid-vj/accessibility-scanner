'use client';

import { UserButton } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { ScanProgressCard } from "@/components/ScanProgressCard";
import { ScanHistoryTable } from "@/components/ScanHistoryTable";
import { ProjectCreationModal } from "@/components/ProjectCreationModal";
import { ProjectSummaryCards } from "@/components/ProjectSummaryCards";
import { GitHubStatusCard } from "@/components/GitHubStatusCard";
import { Plus, ChevronDown, Folder } from "lucide-react";
import { ScanResultModal } from "@/components/ScanResultModal";
import { useRouter } from "next/navigation";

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
    githubConnection: any; // Using any to avoid complex type imports for now, or could import from prisma
    githubClientId?: string;
}

export function DashboardClient({ scans, stats, projects: initialProjects, githubConnection, githubClientId }: DashboardClientProps) {
    const router = useRouter();
    const [projects, setProjects] = useState(initialProjects);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const [url, setUrl] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [activeScanId, setActiveScanId] = useState<string | null>(null);

    const [isResultModalOpen, setIsResultModalOpen] = useState(false);
    const [completedScanResult, setCompletedScanResult] = useState<any>(null);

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
        ? scans.filter(s => s.projectId === selectedProjectId)
        : [];

    const [scanMode, setScanMode] = useState<'url' | 'repo'>('url');
    const [repositories, setRepositories] = useState<any[]>([]);
    const [selectedRepoId, setSelectedRepoId] = useState('');
    const [selectedRepoName, setSelectedRepoName] = useState('');
    const [selectedStandards, setSelectedStandards] = useState<string[]>([]);

    // Sync standards when project changes
    useEffect(() => {
        if (selectedProject) {
            // @ts-ignore - standards might not be in the type definition yet if not regenerated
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
                const res = await fetch(`/api/scan-status?id=${activeScanId}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.status === 'Completed' || data.status === 'Failed') {
                        setActiveScanId(null);
                        if (data.status === 'Completed') {
                            setMessage('✓ Scan completed successfully!');
                            setCompletedScanResult(data);
                            setIsResultModalOpen(true);
                            // Refresh scans list (optional, or rely on parent re-render if data was fetched there)
                            // Ideally, we should trigger a refresh of the scans list here.
                            // Since scans are passed as props, we might need to reload the page or fetch scans client-side.
                            // For now, let's just show the modal. The user can refresh to see history.
                            // BETTER: Trigger a router refresh to update server components
                            // window.location.reload(); // Removed: We refresh on modal close now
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
                // Note: Removed automatic reload - useScanPoller will update UI when complete
            } else {
                setMessage('✗ Failed to queue Repo scan.');
            }
        } catch (error) { // eslint-disable-line @typescript-eslint/no-unused-vars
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
                setUrl('');
                // Note: Removed automatic reload - useScanPoller will update UI when complete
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
        <div className="min-h-screen bg-gray-950 text-gray-100">
            {/* Header */}
            <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>

                        {/* Project Selector */}
                        <div className="relative">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors border border-gray-700"
                            >
                                <Folder className="w-4 h-4 text-gray-400" />
                                <span className="font-medium text-sm">
                                    {selectedProject ? selectedProject.name : 'Select Project'}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isDropdownOpen && (
                                <>
                                    {/* Backdrop to close dropdown when clicking outside */}
                                    <div
                                        className="fixed inset-0 z-[9998] bg-transparent"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsDropdownOpen(false);
                                        }}
                                    />

                                    <div className="absolute top-full left-0 mt-2 w-64 bg-black border-2 border-gray-500 rounded-xl shadow-2xl overflow-hidden z-[9999]">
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
                                                    className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${selectedProjectId === project.id
                                                        ? 'bg-purple-900/60 text-purple-200'
                                                        : 'hover:bg-gray-700 text-gray-300'
                                                        }`}
                                                >
                                                    <span className="truncate">{project.name}</span>
                                                    {selectedProjectId === project.id && (
                                                        <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 ml-2" />
                                                    )}
                                                </button>
                                            ))}
                                            <div className="h-px bg-gray-700 my-2" />
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setIsDropdownOpen(false);
                                                    // Use setTimeout to ensure dropdown closes before modal opens
                                                    setTimeout(() => setIsProjectModalOpen(true), 0);
                                                }}
                                                className="w-full text-left px-4 py-2 rounded-lg text-sm hover:bg-gray-700 text-sky-400 flex items-center gap-2 cursor-pointer"
                                            >
                                                <Plus className="w-4 h-4" /> Create New Project
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <UserButton afterSignOutUrl="/" />
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
                {/* Message Banner */}
                {message && (
                    <div className={`p-4 rounded-lg border ${message.startsWith('✓')
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/30 text-red-400'
                        }`}>
                        {message}
                    </div>
                )}

                {projects.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 max-w-lg mx-auto">
                            <Folder className="w-16 h-16 text-gray-600 mx-auto mb-6" />
                            <h2 className="text-2xl font-bold mb-4">No Projects Yet</h2>
                            <p className="text-gray-400 mb-8">Create your first project to start scanning websites for accessibility issues.</p>
                            <button
                                onClick={() => setIsProjectModalOpen(true)}
                                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 mx-auto"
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
                                onComplete={() => setActiveScanId(null)}
                            />
                        )}

                        {/* Scan Panel */}
                        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
                            <div className="max-w-3xl">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-semibold">Start New Scan</h2>

                                    {githubConnection && (
                                        <div className="flex bg-gray-800 rounded-lg p-1 border border-gray-700">
                                            <button
                                                onClick={() => setScanMode('url')}
                                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${scanMode === 'url'
                                                    ? 'bg-gray-700 text-white shadow-sm'
                                                    : 'text-gray-400 hover:text-gray-300'
                                                    }`}
                                            >
                                                Scan URL
                                            </button>
                                            <button
                                                onClick={() => setScanMode('repo')}
                                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${scanMode === 'repo'
                                                    ? 'bg-purple-600 text-white shadow-sm'
                                                    : 'text-gray-400 hover:text-gray-300'
                                                    }`}
                                            >
                                                Scan Repository
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="mb-6 bg-gray-950/50 p-4 rounded-lg border border-gray-800">
                                    <label className="text-sm font-medium text-gray-300 flex items-center gap-2 mb-3">
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                                        Compliance Standards
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        <label className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={true}
                                                disabled
                                                className="w-4 h-4 text-purple-600 rounded border-gray-700 bg-gray-900 focus:ring-purple-500"
                                            />
                                            <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">WCAG 2.1</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={selectedStandards.includes('section508')}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedStandards([...selectedStandards, 'section508']);
                                                    } else {
                                                        setSelectedStandards(selectedStandards.filter(s => s !== 'section508'));
                                                    }
                                                }}
                                                className="w-4 h-4 text-purple-600 rounded border-gray-700 bg-gray-900 focus:ring-purple-500"
                                            />
                                            <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">Section 508</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={selectedStandards.includes('aca')}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedStandards([...selectedStandards, 'aca']);
                                                    } else {
                                                        setSelectedStandards(selectedStandards.filter(s => s !== 'aca'));
                                                    }
                                                }}
                                                className="w-4 h-4 text-purple-600 rounded border-gray-700 bg-gray-900 focus:ring-purple-500"
                                            />
                                            <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">ACA</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={selectedStandards.includes('aoda')}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedStandards([...selectedStandards, 'aoda']);
                                                    } else {
                                                        setSelectedStandards(selectedStandards.filter(s => s !== 'aoda'));
                                                    }
                                                }}
                                                className="w-4 h-4 text-purple-600 rounded border-gray-700 bg-gray-900 focus:ring-purple-500"
                                            />
                                            <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">AODA</span>
                                        </label>
                                    </div>
                                </div>

                                {scanMode === 'repo' && githubConnection ? (
                                    <div className="flex flex-col gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-300">Select Repository</label>
                                            <select
                                                value={selectedRepoId}
                                                onChange={(e) => {
                                                    setSelectedRepoId(e.target.value);
                                                    // Find repo name for display/logic
                                                    const repo = repositories.find(r => r.id === e.target.value);
                                                    if (repo) setSelectedRepoName(repo.name);
                                                }}
                                                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                                            >
                                                <option value="">Select a repository...</option>
                                                {repositories.map((repo: any) => (
                                                    <option key={repo.id} value={repo.id}>
                                                        {repo.name} {repo.private ? '(Private)' : ''}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <button
                                            onClick={handleRepoScan}
                                            disabled={isLoading || !selectedRepoId}
                                            className="w-full px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                                        >
                                            {isLoading ? 'Scanning...' : 'Scan Repository'}
                                        </button>

                                        <p className="text-xs text-gray-500 text-center">
                                            A new project will be automatically created if one doesn't exist for this repository.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-6">
                                        <p className="text-gray-400 text-sm mb-2">
                                            Enter the URL of the website you want to scan for accessibility issues.
                                        </p>
                                        <form onSubmit={handleUrlScan} className="flex gap-4">
                                            <input
                                                type="url"
                                                placeholder="https://example.com"
                                                value={url}
                                                onChange={(e) => setUrl(e.target.value)}
                                                required
                                                className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent text-gray-100 placeholder-gray-500"
                                            />
                                            <button
                                                type="submit"
                                                disabled={isLoading}
                                                className="px-8 py-3 bg-sky-600 hover:bg-sky-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
                                            >
                                                {isLoading ? 'Scanning...' : 'Scan URL'}
                                            </button>
                                        </form>

                                        {!githubConnection && (
                                            <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                                                <p className="text-sm text-gray-500">Want to scan your code directly?</p>
                                                <button
                                                    onClick={() => document.querySelector('.github-card')?.scrollIntoView({ behavior: 'smooth' })}
                                                    className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                                                >
                                                    Connect GitHub
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Scan History Table */}
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Recent Scans</h2>
                            <a href="/dashboard/history" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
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
                    router.refresh(); // Refresh server components (history list) when modal closes
                }}
                scanResult={completedScanResult}
            />
        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function StatCard({ title, value, accentColor }: { title: string; value: string; accentColor: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
            <p className="text-sm text-gray-400 font-medium mb-2">{title}</p>
            <p className={`text-3xl font-bold ${accentColor}`}>{value}</p>
        </div>
    );
}
