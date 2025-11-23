import { useState, useEffect } from 'react';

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
 */
export function useScanPoller(scanId: string | null) {
    const [scanData, setScanData] = useState<ScanResult | null>(null);
    const [isPolling, setIsPolling] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!scanId) {
            setScanData(null);
            setIsPolling(false);
            return;
        }

        setIsPolling(true);
        setError(null);

        const fetchScanStatus = async () => {
            try {
                const res = await fetch(`/api/scan-status/${scanId}`);

                if (!res.ok) {
                    throw new Error('Failed to fetch scan status');
                }

                const data = await res.json();
                setScanData(data);

                // Stop polling if scan is completed or failed
                if (data.status === 'Completed' || data.status === 'Failed') {
                    setIsPolling(false);
                }
            } catch (err) {
                console.error('[POLL_ERROR]', err);
                setError('Failed to fetch scan status');
                setIsPolling(false);
            }
        };

        // Initial fetch
        fetchScanStatus();

        // Set up polling interval (3 seconds)
        const interval = setInterval(() => {
            if (scanData?.status !== 'Completed' && scanData?.status !== 'Failed') {
                fetchScanStatus();
            } else {
                clearInterval(interval);
            }
        }, 3000);

        // Cleanup on unmount or scanId change
        return () => {
            clearInterval(interval);
        };
    }, [scanId]);

    return { scanData, isPolling, error };
}
