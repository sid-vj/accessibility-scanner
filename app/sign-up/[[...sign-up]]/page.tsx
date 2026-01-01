"use client";
import { SignUp } from "@clerk/nextjs";
import { useState } from "react";
import Link from "next/link";


export default function Page() {
    const [accepted, setAccepted] = useState(false);

    if (!accepted) {
        return (
            <div className="min-h-screen bg-slate-50 flex justify-center items-center p-4">
                <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200 max-w-md w-full">
                    <h1 className="text-2xl font-bold mb-4 text-slate-900">Create Account</h1>
                    <p className="text-slate-600 mb-6">
                        To continue, please review and accept our Terms of Service.
                    </p>

                    <div className="flex items-start space-x-3 mb-6 p-4 bg-slate-50 rounded-md border border-slate-100">
                        <div className="flex items-center h-5">
                            <input
                                id="terms"
                                type="checkbox"
                                checked={accepted}
                                onChange={(e) => setAccepted(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                            />
                        </div>
                        <label
                            htmlFor="terms"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-700 pt-1"
                        >
                            I accept the <Link href="/terms-us" target="_blank" className="text-blue-600 hover:underline">Terms of Service</Link>
                        </label>
                    </div>

                    <p className="text-xs text-slate-500 mb-4">
                        By checking the box, you confirm that you have read, understood, and agree to be bound by the Terms of Service.
                    </p>

                    <button
                        onClick={() => { }}
                        disabled={!accepted}
                        className={`w-full py-2.5 px-4 rounded-md text-white font-medium transition-colors ${accepted
                            ? "bg-slate-900 hover:bg-slate-800"
                            : "bg-slate-300 cursor-not-allowed"
                            }`}
                    >
                        {accepted ? "Continue to Sign Up" : "Accept to Continue"}
                    </button>

                    {/* Hidden functional button to avoid hydration issues if needed, but here we just toggle state */}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex justify-center items-center p-4">
            <SignUp
                appearance={{
                    elements: {
                        rootBox: "mx-auto",
                        card: "bg-white shadow-sm border border-slate-200",
                        headerTitle: "text-[#0F172A]",
                        headerSubtitle: "text-slate-500",
                        socialButtonsBlockButton: "border-slate-200 hover:bg-slate-50",
                        formButtonPrimary: "bg-[#0071E3] hover:bg-[#0077ED]",
                        footerActionLink: "text-blue-600 hover:text-blue-700"
                    }
                }}
            />
        </div>
    );
}
