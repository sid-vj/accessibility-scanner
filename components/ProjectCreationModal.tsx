'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Plus, Globe, Layout, Github, Shield, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProjectCreationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onProjectCreated: (project: any) => void;
}

export function ProjectCreationModal({ isOpen, onClose, onProjectCreated }: ProjectCreationModalProps) {
    const [name, setName] = useState('');
    const [domain, setDomain] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [repos, setRepos] = useState<any[]>([]);
    const [selectedRepo, setSelectedRepo] = useState<string>('');
    const [isLoadingRepos, setIsLoadingRepos] = useState(false);
    const [selectedStandards, setSelectedStandards] = useState<string[]>([]);

    // Fetch repos when modal opens
    useEffect(() => {
        if (isOpen) {
            setIsLoadingRepos(true);
            fetch('/api/github/repos')
                .then(res => res.json())
                .then(data => {
                    if (data.repos) {
                        setRepos(data.repos);
                    }
                })
                .catch(err => console.error('Failed to fetch repos', err))
                .finally(() => setIsLoadingRepos(false));
        }
    }, [isOpen]);

    // For SSR compatibility - only render portal on client
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    if (!isOpen || !mounted) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const selectedRepoData = repos.find(r => r.id === selectedRepo);
            const res = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    domain,
                    githubRepoId: selectedRepo,
                    githubRepoName: selectedRepoData ? selectedRepoData.name : undefined,
                    standards: [
                        'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa',
                        ...(selectedStandards.includes('wcag22') ? ['wcag22aa'] : []),
                        ...(selectedStandards.includes('section508') ? ['section508'] : []),
                    ]
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to create project');
            }

            onProjectCreated(data);
            onClose();
            setName('');
            setDomain('');
            setSelectedRepo('');
            setSelectedStandards([]);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const standards = [
        { id: 'wcag21', label: 'WCAG 2.1 (A/AA)', required: true },
        { id: 'wcag22', label: 'WCAG 2.2', required: false },
        { id: 'section508', label: 'Section 508', required: false },
    ];

    // Use portal to render modal at document body level - escapes any stacking context issues
    return createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/30 backdrop-blur-md p-4 animate-in fade-in duration-200 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200/50 animate-in zoom-in-95 duration-200 my-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Create New Project</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Project Name */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Layout className="w-4 h-4 text-gray-400" />
                            Project Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Marketing Site"
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            required
                        />
                    </div>

                    {/* Domain URL */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Globe className="w-4 h-4 text-gray-400" />
                            Domain URL
                        </label>
                        <input
                            type="url"
                            value={domain}
                            onChange={(e) => setDomain(e.target.value)}
                            placeholder="https://example.com"
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            required
                        />
                        <p className="text-xs text-gray-500">All scans will be grouped under this domain.</p>
                    </div>

                    {/* GitHub Repository */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Github className="w-4 h-4 text-gray-400" />
                            Link GitHub Repository (Optional)
                        </label>
                        <div className="relative">
                            <select
                                value={selectedRepo}
                                onChange={(e) => setSelectedRepo(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer"
                                disabled={isLoadingRepos}
                            >
                                <option value="">Select a repository...</option>
                                {repos.map(repo => (
                                    <option key={repo.id} value={repo.id}>
                                        {repo.name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                {isLoadingRepos ? (
                                    <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                                ) : (
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Compliance Standards */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-gray-400" />
                            Compliance Standards
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {standards.map((std) => (
                                <label
                                    key={std.id}
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                        std.required
                                            ? "bg-blue-50 border-blue-200"
                                            : selectedStandards.includes(std.id)
                                                ? "bg-blue-50 border-blue-200"
                                                : "bg-gray-50 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50"
                                    )}
                                >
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
                                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                    />
                                    <span className={cn(
                                        "text-sm font-medium",
                                        std.required || selectedStandards.includes(std.id)
                                            ? "text-blue-700"
                                            : "text-gray-700"
                                    )}>
                                        {std.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors text-sm font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Plus className="w-4 h-4" />
                                    Create Project
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
