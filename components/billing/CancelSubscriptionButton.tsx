"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CancelSubscriptionButton() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleCancel = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/subscription/cancel", {
                method: "POST",
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Failed to cancel");
            }

            alert("Subscription cancelled successfully.");
            router.refresh();
        } catch (error) {
            alert("Error cancelling subscription: " + (error as Error).message);
        } finally {
            setIsLoading(false);
            setShowConfirm(false);
        }
    };

    if (showConfirm) {
        return (
            <div className="mt-4 p-4 border border-red-100 bg-red-50 rounded-lg">
                <p className="text-sm text-red-800 mb-3 font-medium">Are you sure you want to cancel your subscription? You will lose access to premium features immediately.</p>
                <div className="flex gap-3">
                    <button
                        onClick={handleCancel}
                        disabled={isLoading}
                        className="text-xs px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium"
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
        <div className="mt-6 border-t pt-6">
            <button
                onClick={() => setShowConfirm(true)}
                className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                Cancel Subscription
            </button>
        </div>
    );
}
