"use client";

import Image from "next/image";
import Link from "next/link";
import { Linkedin } from "lucide-react";
import { usePathname } from "next/navigation";

export function Footer() {
    const currentYear = new Date().getFullYear();
    const pathname = usePathname();

    // Minimal footer checks (Landing, Waitlist, Terms, Privacy, Cancellation)
    const isMinimalWrapper = pathname === "/" || pathname === "/waitlist" || pathname === "/terms-us" || pathname === "/privacy-policy-us" || pathname === "/cancellation-policy";

    return (
        <footer className="w-full border-t border-slate-200 bg-white py-12 text-sm text-slate-600">
            <div className="container mx-auto px-4 sm:px-8">
                <div className={`grid grid-cols-1 gap-8 ${isMinimalWrapper ? 'md:grid-cols-2 justify-between' : 'md:grid-cols-4'} lg:gap-12`}>

                    {/* Brand Column */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2">
                            <div className="relative h-6 w-6 overflow-hidden rounded-md shadow-sm">
                                <Image
                                    src="/aailogo.png"
                                    alt="Accessify AI Logo"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <span className="font-bold text-[#1D1D1F]">Accessify AI</span>
                        </div>
                        <p className="text-xs text-slate-500">
                            Automated accessibility compliance for modern dev teams.
                        </p>
                        <div className="text-xs text-slate-400 mt-2">
                            <p>© {currentYear} Accessify AI.</p>
                            <p>All rights reserved.</p>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Built in Chennai 🇮🇳 for global accessibility.</p>
                    </div>

                    {/* Product Column - Hide on minimal pages */}
                    {!isMinimalWrapper && (
                        <div className="flex flex-col gap-3">
                            <h3 className="font-semibold text-[#1D1D1F]">Product</h3>
                            <Link href="/pricing" className="hover:text-blue-600 transition-colors">Pricing</Link>
                            <Link href="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link>
                            <Link href="/dashboard/history" className="hover:text-blue-600 transition-colors">Scan History</Link>
                        </div>
                    )}

                    {/* Support Column - Hide on minimal pages */}
                    {!isMinimalWrapper && (
                        <div className="flex flex-col gap-3">
                            <h3 className="font-semibold text-[#1D1D1F]">Support</h3>
                            <Link href="/contact" className="hover:text-blue-600 transition-colors">Contact Us</Link>
                            <a href="mailto:support@accessify-ai.com" className="hover:text-blue-600 transition-colors">support@accessify-ai.com</a>
                        </div>
                    )}

                    {/* Legal & Social Column */}
                    <div className={`flex flex-col gap-3 ${isMinimalWrapper ? 'items-start md:items-end' : ''}`}>
                        <h3 className="font-semibold text-[#1D1D1F]">Legal & Social</h3>
                        <Link href="/terms-us" className="hover:text-blue-600 transition-colors">Terms of Service</Link>
                        <Link href="/privacy-policy-us" className="hover:text-blue-600 transition-colors">Privacy Policy</Link>
                        <Link href="/cancellation-policy" className="hover:text-blue-600 transition-colors">Cancellation Policy</Link>
                        <div className="mt-2">
                            <a
                                href="https://www.linkedin.com/company/accessifyai/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-slate-500 hover:text-[#0A66C2] transition-colors"
                            >
                                <Linkedin className="h-5 w-5" />
                                <span>Follow on LinkedIn</span>
                            </a>
                        </div>
                    </div>

                </div>
            </div>
        </footer>
    );
}
