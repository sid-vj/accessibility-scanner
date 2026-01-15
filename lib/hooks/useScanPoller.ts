import { useState, useEffect, useRef, useCallback } from 'react';

interface ScanResult {
    id: string;
    userId: string;
    targetUrl: string | null;
    scanType: string;
    status: string;
    score: number | null;
    failedComponents: string[];
    createdAt: Date;
}

/**
 * Custom hook to poll scan status every 3 seconds
 * Stops polling when scan is completed or failed
 * Handles errors gracefully without crashing the UI
 */
export function useScanPoller(scanId: string | null) {
    const [scanData, setScanData] = useState<ScanResult | null>(null);
    const [isPolling, setIsPolling] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Track if component is mounted to prevent state updates after unmount
    const isMountedRef = useRef(true);
    // Track consecutive failures to stop polling after too many
    const failureCountRef = useRef(0);
    const MAX_FAILURES = 5;

    const fetchScanStatus = useCallback(async () => {
        if (!scanId) return;

        try {
            const res = await fetch(`/api/scan-status/${scanId}`);

            if (!isMountedRef.current) return;

            if (!res.ok) {
                // Handle HTTP errors gracefully
                const status = res.status;
                console.warn(`[POLL] Scan status returned ${status}`);

                // Stop polling on permanent errors
                if (status === 404 || status === 401 || status === 403) {
                    setError('Scan not found or access denied');
                    setIsPolling(false);
                    return;
                }

                // For rate limits or server errors, just increment failure count
                failureCountRef.current++;
                if (failureCountRef.current >= MAX_FAILURES) {
                    console.warn('[POLL] Max failures reached, stopping poll');
                    setIsPolling(false);
                }
                return;
            }

            // Success - reset failure count
            failureCountRef.current = 0;

            const data = await res.json();

            if (!isMountedRef.current) return;

            setScanData(data);
            setError(null);

            // Stop polling if scan is completed or failed
            if (data.status === 'Completed' || data.status === 'Failed') {
                setIsPolling(false);
            }
        } catch (err) {
            // Network errors (fetch failed completely)
            if (!isMountedRef.current) return;

            console.warn('[POLL] Network error:', err);
            failureCountRef.current++;

            // Don't immediately show error - only after multiple failures
            if (failureCountRef.current >= MAX_FAILURES) {
                setError('Connection lost');
                setIsPolling(false);
            }
            // Continue polling on transient network errors
        }
    }, [scanId]);

    useEffect(() => {
        isMountedRef.current = true;
        failureCountRef.current = 0;

        if (!scanId) {
            setScanData(null);
            setIsPolling(false);
            setError(null);
            return;
        }

        setIsPolling(true);
        setError(null);

        // Initial fetch
        fetchScanStatus();

        // Set up polling interval (4 seconds - slightly longer to reduce rate limits)
        const interval = setInterval(() => {
            fetchScanStatus();
        }, 4000);

        // Cleanup on unmount or scanId change
        return () => {
            isMountedRef.current = false;
            clearInterval(interval);
        };
    }, [scanId, fetchScanStatus]);

    return { scanData, isPolling, error };
}
