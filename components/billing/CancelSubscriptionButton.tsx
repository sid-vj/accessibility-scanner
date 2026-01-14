"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CancelSubscriptionButtonProps {
    isAnnual?: boolean;
    periodEnd?: string;
}

export function CancelSubscriptionButton({ isAnnual = false, periodEnd }: CancelSubscriptionButtonProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleCancel = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/subscription/cancel", {
                method: "POST",
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to cancel");
            }

            setResult({ success: true, message: data.message });
            // Delay refresh to show message
            setTimeout(() => {
                router.refresh();
            }, 3000);
        } catch (error) {
            setResult({ success: false, message: (error as Error).message });
        } finally {
            setIsLoading(false);
        }
    };

    // Show result after cancellation
    if (result) {
        return (
            <div className={`mt-4 p-4 rounded-lg border ${result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                <p className={`text-sm ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                    {result.message}
                </p>
                {result.success && (
                    <p className="text-xs text-gray-500 mt-2">Refreshing page...</p>
                )}
            </div>
        );
    }

    if (showConfirm) {
        return (
            <div className="mt-4 p-4 border border-red-100 bg-red-50 rounded-lg">
                <p className="text-sm text-red-800 mb-2 font-medium">Are you sure you want to cancel?</p>

                {/* Policy-aware messaging */}
                <div className="text-xs text-red-700 mb-3 space-y-1">
                    {isAnnual ? (
                        <>
                            <p>• <strong>Annual Plan:</strong> Per our policy, 30 days notice is required.</p>
                            <p>• Access continues until {periodEnd ? new Date(periodEnd).toLocaleDateString() : 'the end of your notice period'}.</p>
                            <p>• No refund on discounted annual fees after 30 days.</p>
                        </>
                    ) : (
                        <>
                            <p>• <strong>Monthly Plan:</strong> Access continues until {periodEnd ? new Date(periodEnd).toLocaleDateString() : 'the end of your billing period'}.</p>
                            <p>• No refund for partial months as per our policy.</p>
                        </>
                    )}
                    <p className="pt-1 text-blue-700">💡 <strong>Tip:</strong> Consider pausing instead to preserve your data!</p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={handleCancel}
                        disabled={isLoading}
                        className="text-xs px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium disabled:opacity-50"
                    >
                        {isLoading ? "Cancelling..." : "Yes, Cancel Subscription"}
                    </button>
                    <button
                        onClick={() => setShowConfirm(false)}
                        disabled={isLoading}
                        className="text-xs px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                    >
                        Keep Subscription
                    </button>
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={() => setShowConfirm(true)}
            className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
            Cancel Subscription
        </button>
    );
}
