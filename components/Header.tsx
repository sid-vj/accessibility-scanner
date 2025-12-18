
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, SignedIn, SignedOut, SignInButton, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function Header() {
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user } = useUser();
    const isAdmin = user?.primaryEmailAddress?.emailAddress === 'siddarth.vijayanand.7@gmail.com';

    const navLinks = [
        { href: "/pricing", label: "Pricing" },
        { href: "/dashboard", label: "Dashboard" },
        { href: "/dashboard/history", label: "History" },
        { href: "/contact", label: "Contact" },
        { href: "/profile", label: "Profile" },
        ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
    ];

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl transition-all supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-8">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 font-semibold text-lg tracking-tight text-[#1D1D1F]">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                            <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm4.28 10.28a.75.75 0 0 0 0-1.06l-3-3a.75.75 0 1 0-1.06 1.06l1.72 1.72H8.25a.75.75 0 0 0 0 1.5h5.69l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3Z" clipRule="evenodd" />
                        </svg>
                    </div>
                    Accessify AI
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-blue-600",
                                pathname === link.href ? "text-blue-600" : "text-gray-500"
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* User Actions & Mobile Menu Toggle */}
                <div className="flex items-center gap-4">
                    <SignedIn>
                        <UserButton
                            afterSignOutUrl="/"
                            appearance={{
                                elements: {
                                    avatarBox: "h-9 w-9 ring-2 ring-white shadow-sm"
                                }
                            }}
                        />
                    </SignedIn>
                    <SignedOut>
                        <SignInButton mode="modal">
                            <button className="hidden md:block rounded-full bg-[#1D1D1F] px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-105 active:scale-95">
                                Sign In
                            </button>
                        </SignInButton>
                    </SignedOut>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden border-t border-gray-100 bg-white/95 backdrop-blur-xl absolute w-full left-0 shadow-lg animate-in slide-in-from-top-5">
                    <nav className="flex flex-col p-4 space-y-4">
                        <Link
                            href="/features"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                                "text-base font-medium px-4 py-3 rounded-lg transition-colors hover:bg-gray-50",
                                pathname === "/features" ? "text-blue-600 bg-blue-50" : "text-gray-600"
                            )}
                        >
                            Features
                        </Link>
                        <Link
                            href="/how-it-works"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                                "text-base font-medium px-4 py-3 rounded-lg transition-colors hover:bg-gray-50",
                                pathname === "/how-it-works" ? "text-blue-600 bg-blue-50" : "text-gray-600"
                            )}
                        >
                            How it Works
                        </Link>
                        <Link
                            href="/pricing"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                                "text-base font-medium px-4 py-3 rounded-lg transition-colors hover:bg-gray-50",
                                pathname === "/pricing" ? "text-blue-600 bg-blue-50" : "text-gray-600"
                            )}
                        >
                            Pricing
                        </Link>
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={cn(
                                    "text-base font-medium px-4 py-3 rounded-lg transition-colors hover:bg-gray-50",
                                    pathname === link.href ? "text-blue-600 bg-blue-50" : "text-gray-600"
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <SignedOut>
                            <SignInButton mode="modal">
                                <button className="w-full rounded-lg bg-[#1D1D1F] px-4 py-3 text-sm font-medium text-white transition-transform active:scale-95">
                                    Sign In
                                </button>
                            </SignInButton>
                        </SignedOut>
                    </nav>
                </div>
            )}
        </header>
    );
}
