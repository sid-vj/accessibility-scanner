"use client";

import { AlertTriangle, Lock } from "lucide-react";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface UsageGateProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'scan' | 'fix';
    planName: string;
}

export function UsageGate({ isOpen, onClose, type, planName }: UsageGateProps) {
    const isFree = planName === 'Free';

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader className="flex flex-col items-center text-center">
                    <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center mb-4">
                        <Lock className="h-6 w-6 text-amber-600" />
                    </div>
                    <DialogTitle className="text-xl font-bold text-slate-900">
                        {type === 'scan' ? 'Scan Limit Reached' : 'AI Fix Limit Reached'}
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 mt-2">
                        You've used all your {type === 'scan' ? 'scans' : 'AI fixes'} for this month on the <strong>{planName}</strong> plan.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-3 mt-6">
                    <Link
                        href={process.env.NEXT_PUBLIC_CLERK_PAYMENT_LINK_PRO || '/pricing'}
                        target={process.env.NEXT_PUBLIC_CLERK_PAYMENT_LINK_PRO ? "_blank" : undefined}
                        className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Upgrade to Pro
                    </Link>
                    <button
                        onClick={onClose}
                        className="w-full inline-flex justify-center items-center px-4 py-2 border border-slate-200 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 focus:outline-none"
                    >
                        Maybe Later
                    </button>

                    {!isFree && (
                        <p className="text-xs text-center text-slate-400 mt-2">
                            Need a custom higher limit? <Link href="/contact" className="underline hover:text-slate-600">Contact Sales</Link>
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
