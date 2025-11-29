'use client';

import { useState } from 'react';
import { X, Plus, Globe, Layout } from 'lucide-react';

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
    useState(() => {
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
    });

    if (!isOpen) return null;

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
                        ...(selectedStandards.includes('section508') ? ['section508'] : []),
                        ...(selectedStandards.includes('aca') ? ['aca'] : []),
                        ...(selectedStandards.includes('aoda') ? ['aoda'] : []),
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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md shadow-2xl">
                <div className="flex items-center justify-between p-6 border-b border-gray-800">
                    <h2 className="text-xl font-bold text-white">Create New Project</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <Layout className="w-4 h-4" /> Project Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Marketing Site"
                            className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <Globe className="w-4 h-4" /> Domain URL
                        </label>
                        <input
                            type="url"
                            value={domain}
                            onChange={(e) => setDomain(e.target.value)}
                            placeholder="https://example.com"
                            className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                            required
                        />
                        <p className="text-xs text-gray-500">All scans will be grouped under this domain.</p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                            Link GitHub Repository (Optional)
                        </label>
                        <select
                            value={selectedRepo}
                            onChange={(e) => setSelectedRepo(e.target.value)}
                            className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                            disabled={isLoadingRepos}
                        >
                            <option value="">Select a repository...</option>
                            {repos.map(repo => (
                                <option key={repo.id} value={repo.id}>
                                    {repo.name}
                                </option>
                            ))}
                        </select>
                    </div>


                    <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                            Compliance Standards
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex items-center gap-2 p-3 bg-gray-950 border border-gray-800 rounded-lg cursor-pointer hover:border-purple-500/50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={true}
                                    disabled
                                    className="w-4 h-4 text-purple-600 rounded border-gray-700 bg-gray-900 focus:ring-purple-500"
                                />
                                <span className="text-sm text-gray-300">WCAG 2.1 (A/AA)</span>
                            </label>
                            <label className="flex items-center gap-2 p-3 bg-gray-950 border border-gray-800 rounded-lg cursor-pointer hover:border-purple-500/50 transition-colors">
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
                                <span className="text-sm text-gray-300">Section 508</span>
                            </label>
                            <label className="flex items-center gap-2 p-3 bg-gray-950 border border-gray-800 rounded-lg cursor-pointer hover:border-purple-500/50 transition-colors">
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
                                <span className="text-sm text-gray-300">ACA (Canada)</span>
                            </label>
                            <label className="flex items-center gap-2 p-3 bg-gray-950 border border-gray-800 rounded-lg cursor-pointer hover:border-purple-500/50 transition-colors">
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
                                <span className="text-sm text-gray-300">AODA (Ontario)</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors text-sm font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>Creating...</>
                            ) : (
                                <>
                                    <Plus className="w-4 h-4" /> Create Project
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
