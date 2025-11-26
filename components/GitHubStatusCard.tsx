'use client';

import { useState } from 'react';
import { Github, CheckCircle, XCircle, RefreshCw, LogOut } from 'lucide-react';

interface GitHubStatusCardProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    connection: any;
    githubClientId?: string;
}

export function GitHubStatusCard({ connection, githubClientId }: GitHubStatusCardProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleConnect = () => {
        if (!githubClientId) {
            setMessage({ type: 'error', text: 'GitHub Client ID not configured' });
            return;
        }
        window.location.href = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&scope=repo,user:email`;
    };

    const handleDisconnect = async () => {
        if (!confirm('Are you sure you want to disconnect your GitHub account?')) return;

        setIsLoading(true);
        setMessage(null);
        try {
            const res = await fetch('/api/github/disconnect', { method: 'DELETE' });
            if (res.ok) {
                window.location.reload();
            } else {
                setMessage({ type: 'error', text: 'Failed to disconnect' });
            }
        } catch (error) { // eslint-disable-line @typescript-eslint/no-unused-vars
            setMessage({ type: 'error', text: 'Error disconnecting' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleTestConnection = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const res = await fetch('/api/github/test-connection');
            if (res.ok) {
                setMessage({ type: 'success', text: 'Connection is valid!' });
            } else {
                setMessage({ type: 'error', text: 'Connection test failed. Please reconnect.' });
            }
        } catch (error) { // eslint-disable-line @typescript-eslint/no-unused-vars
            setMessage({ type: 'error', text: 'Error testing connection' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 relative overflow-hidden z-0">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <Github className="w-32 h-32" />
            </div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Github className="w-5 h-5" />
                        GitHub Integration
                    </h3>
                    {connection && (
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Connected
                        </span>
                    )}
                </div>

                {message && (
                    <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${message.type === 'success'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                        {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {message.text}
                    </div>
                )}

                {connection ? (
                    <div className="space-y-4">
                        <div className="bg-gray-950/50 rounded-lg p-4 border border-gray-800">
                            <p className="text-sm text-gray-400 mb-1">Connected Account</p>
                            <p className="text-white font-medium flex items-center gap-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={`https://github.com/${connection.username}.png`}
                                    alt={connection.username}
                                    className="w-6 h-6 rounded-full"
                                />
                                {connection.username}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                                Connected on {new Date(connection.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleTestConnection}
                                disabled={isLoading}
                                className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors border border-gray-700 flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                                Test Connection
                            </button>
                            <button
                                onClick={handleDisconnect}
                                disabled={isLoading}
                                className="flex-1 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium rounded-lg transition-colors border border-red-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <LogOut className="w-4 h-4" />
                                Disconnect
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-4">
                        <p className="text-gray-400 text-sm mb-6">
                            Connect your GitHub account to scan private repositories and automate accessibility checks.
                        </p>
                        <button
                            onClick={handleConnect}
                            className="w-full px-4 py-2.5 bg-[#24292F] hover:bg-[#24292F]/90 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            <Github className="w-5 h-5" />
                            Connect GitHub
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
