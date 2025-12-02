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
        <div className="glass-card rounded-2xl p-8 relative overflow-hidden z-0 border border-black/5 shadow-sm hover:shadow-md transition-all">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
                <Github className="w-48 h-48" />
            </div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-foreground">
                        <div className="p-2 bg-foreground/5 rounded-lg">
                            <Github className="w-6 h-6" />
                        </div>
                        GitHub Integration
                    </h3>
                    {connection && (
                        <span className="px-3 py-1 bg-green-500/10 text-green-600 text-xs font-medium rounded-full border border-green-500/20 flex items-center gap-1.5 backdrop-blur-sm">
                            <CheckCircle className="w-3.5 h-3.5" /> Connected
                        </span>
                    )}
                </div>

                {message && (
                    <div className={`mb-6 p-4 rounded-xl text-sm flex items-center gap-3 ${message.type === 'success'
                        ? 'bg-green-500/10 text-green-700 border border-green-500/20'
                        : 'bg-red-500/10 text-red-700 border border-red-500/20'
                        }`}>
                        {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                        {message.text}
                    </div>
                )}

                {connection ? (
                    <div className="space-y-6">
                        <div className="bg-muted/50 rounded-xl p-5 border border-border/50 backdrop-blur-sm">
                            <p className="text-sm text-muted-foreground mb-1.5 font-medium">Connected Account</p>
                            <div className="flex items-center gap-3">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={`https://github.com/${connection.username}.png`}
                                    alt={connection.username}
                                    className="w-10 h-10 rounded-full ring-2 ring-background shadow-sm"
                                />
                                <div>
                                    <p className="text-foreground font-semibold text-lg">
                                        {connection.username}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Connected on {new Date(connection.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleTestConnection}
                                disabled={isLoading}
                                className="flex-1 px-4 py-2.5 bg-white hover:bg-gray-50 text-foreground text-sm font-medium rounded-xl transition-all border border-border shadow-sm hover:shadow flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                                Test Connection
                            </button>
                            <button
                                onClick={handleDisconnect}
                                disabled={isLoading}
                                className="flex-1 px-4 py-2.5 bg-red-50 hover:bg-red-100/80 text-red-600 text-sm font-medium rounded-xl transition-all border border-red-100 shadow-sm hover:shadow flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <LogOut className="w-4 h-4" />
                                Disconnect
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <p className="text-muted-foreground text-base mb-8 max-w-md mx-auto leading-relaxed">
                            Connect your GitHub account to scan private repositories and automate accessibility checks directly from your workflow.
                        </p>
                        <button
                            onClick={handleConnect}
                            className="w-full sm:w-auto px-8 py-3 bg-[#24292F] hover:bg-[#24292F]/90 text-white font-medium rounded-full transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2.5 mx-auto"
                        >
                            <Github className="w-5 h-5" />
                            Connect GitHub Account
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
