"use client";

import Link from "next/link";
import Image from "next/image";

export function Footer() {
    const currentYear = new Date().getFullYear();
    return (
        <footer className="w-full border-t border-border bg-muted/30 py-12 text-sm text-muted-foreground backdrop-blur-sm">
            <div className="container mx-auto flex flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-8">
                <div className="flex flex-col items-center gap-2 sm:items-start">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="relative h-6 w-6 overflow-hidden rounded-md shadow-sm">
                            <Image
                                src="/aailogo.png"
                                alt="Accessify AI Logo"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <span className="font-semibold text-foreground">Accessify AI</span>
                    </div>
                    <p className="text-xs text-muted-foreground">© {currentYear} Accessify AI. All rights reserved.</p>
                    <p className="text-xs text-muted-foreground/80">Built in Chennai 🇮🇳 for global accessibility.</p>
                </div>

                <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                    <Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
                    <Link href="/dashboard/history" className="hover:text-foreground transition-colors">History</Link>
                    <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
                    <Link href="#" className="hover:text-foreground transition-colors">Privacy</Link>
                    <Link href="#" className="hover:text-foreground transition-colors">Terms</Link>
                </nav>
            </div>
        </footer>
    );
}
