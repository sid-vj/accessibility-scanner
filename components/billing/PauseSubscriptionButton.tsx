"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface PauseSubscriptionButtonProps {
    isPaused?: boolean;
    resumeDate?: string;
}

export function PauseSubscriptionButton({ isPaused = false, resumeDate }: PauseSubscriptionButtonProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showDialog, setShowDialog] = useState(false);
    const [duration, setDuration] = useState(30);

    const handlePause = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/subscription/pause", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ durationDays: duration }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to pause");
            }

            alert(data.message);
            router.refresh();
        } catch (error) {
            alert("Error pausing subscription: " + (error as Error).message);
        } finally {
            setIsLoading(false);
            setShowDialog(false);
        }
    };

    const handleResume = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/subscription/resume", {
                method: "POST",
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to resume");
            }

            alert(data.message);
            router.refresh();
        } catch (error) {
            alert("Error resuming subscription: " + (error as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    // If already paused, show resume option
    if (isPaused) {
        return (
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600">
                        <rect x="6" y="4" width="4" height="16" />
                        <rect x="14" y="4" width="4" height="16" />
                    </svg>
                    <span className="font-medium text-amber-800">Subscription Paused</span>
                </div>
                {resumeDate && (
                    <p className="text-sm text-amber-700 mb-3">
                        Will auto-resume on {new Date(resumeDate).toLocaleDateString()}
                    </p>
                )}
                <button
                    onClick={handleResume}
                    disabled={isLoading}
                    className="text-sm px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium disabled:opacity-50"
                >
                    {isLoading ? "Resuming..." : "Resume Subscription"}
                </button>
            </div>
        );
    }

    // Pause Dialog
    if (showDialog) {
        return (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Pause Subscription</h4>
                <p className="text-sm text-blue-700 mb-3">
                    Instead of canceling, pause your subscription for up to 90 days. Your data and settings are preserved.
                </p>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-blue-800 mb-1">Duration</label>
                    <select
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full border border-blue-300 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                        <option value={30}>30 days</option>
                        <option value={60}>60 days</option>
                        <option value={90}>90 days (maximum)</option>
                    </select>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handlePause}
                        disabled={isLoading}
                        className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                    >
                        {isLoading ? "Pausing..." : "Pause Subscription"}
                    </button>
                    <button
                        onClick={() => setShowDialog(false)}
                        disabled={isLoading}
                        className="text-sm px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={() => setShowDialog(true)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
            </svg>
            Pause Subscription
        </button>
    );
}
