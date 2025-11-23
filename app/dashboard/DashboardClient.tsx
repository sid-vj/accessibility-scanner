'use client';

import { UserButton } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { ScanProgressCard } from "@/components/ScanProgressCard";
import { ScanHistoryTable } from "@/components/ScanHistoryTable";
import { ProjectCreationModal } from "@/components/ProjectCreationModal";
import { ProjectSummaryCards } from "@/components/ProjectSummaryCards";
import { Plus, ChevronDown, Folder } from "lucide-react";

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
}

export function DashboardClient({ scans, stats, projects: initialProjects }: DashboardClientProps) {
    const [projects, setProjects] = useState(initialProjects);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const [url, setUrl] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [activeScanId, setActiveScanId] = useState<string | null>(null);

    // Initialize selected project
    useEffect(() => {
        if (projects.length > 0 && !selectedProjectId) {
            setSelectedProjectId(projects[0].id);
        }
    }, [projects, selectedProjectId]);

    const selectedProject = projects.find(p => p.id === selectedProjectId);

    // Filter scans for selected project
    const projectScans = selectedProjectId
        ? scans.filter(s => s.projectId === selectedProjectId)
        : [];

    const handleProjectCreated = (newProject: any) => {
        setProjects([newProject, ...projects]);
        setSelectedProjectId(newProject.id);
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
                    projectId: selectedProjectId
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setMessage('✓ URL Scan queued successfully!');
                setActiveScanId(data.scanId);
                setUrl('');

                // Refresh page after scan completes
                setTimeout(() => {
                    window.location.reload();
                }, 20000);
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
                                        className="fixed inset-0 z-10"
                                        onClick={() => setIsDropdownOpen(false)}
                                    />

                                    <div className="absolute top-full left-0 mt-2 w-64 bg-gray-900 border border-gray-800 rounded-xl shadow-xl overflow-hidden z-20">
                                        <div className="p-2 max-h-96 overflow-y-auto">
                                            {projects.map(project => (
                                                <button
                                                    key={project.id}
                                                    onClick={() => {
                                                        setSelectedProjectId(project.id);
                                                        setIsDropdownOpen(false);
                                                    }}
                                                    className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${selectedProjectId === project.id
                                                            ? 'bg-purple-500/10 text-purple-400'
                                                            : 'hover:bg-gray-800 text-gray-300'
                                                        }`}
                                                >
                                                    <span className="truncate">{project.name}</span>
                                                    {selectedProjectId === project.id && (
                                                        <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 ml-2" />
                                                    )}
                                                </button>
                                            ))}
                                            <div className="h-px bg-gray-800 my-2" />
                                            <button
                                                onClick={() => {
                                                    setIsProjectModalOpen(true);
                                                    setIsDropdownOpen(false);
                                                }}
                                                className="w-full text-left px-4 py-2 rounded-lg text-sm hover:bg-gray-800 text-sky-400 flex items-center gap-2"
                                            >
                                                <Plus className="w-4 h-4" /> Create New Project
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    <UserButton afterSignOutUrl="/" />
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

                        {/* Scan Progress Card */}
                        {activeScanId && (
                            <ScanProgressCard
                                scanId={activeScanId}
                                onComplete={() => setActiveScanId(null)}
                            />
                        )}

                        {/* URL Scan Panel */}
                        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
                            <div className="max-w-3xl">
                                <h2 className="text-xl font-semibold mb-2">Scan Website</h2>
                                <p className="text-gray-400 text-sm mb-6">
                                    Scanning domain: <span className="text-white font-mono">{selectedProject?.domain}</span>
                                </p>

                                <form onSubmit={handleUrlScan} className="flex gap-4">
                                    <input
                                        type="url"
                                        placeholder={selectedProject?.domain || "https://example.com"}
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
                            </div>
                        </div>

                        {/* Scan History Table */}
                        <ScanHistoryTable scans={projectScans} />
                    </>
                )}
            </main>

            <ProjectCreationModal
                isOpen={isProjectModalOpen}
                onClose={() => setIsProjectModalOpen(false)}
                onProjectCreated={handleProjectCreated}
            />
        </div>
    );
}

function StatCard({ title, value, accentColor }: { title: string; value: string; accentColor: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
            <p className="text-sm text-gray-400 font-medium mb-2">{title}</p>
            <p className={`text-3xl font-bold ${accentColor}`}>{value}</p>
        </div>
    );
}
