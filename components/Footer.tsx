"use client";

import Image from "next/image";

export function Footer() {
    const currentYear = new Date().getFullYear();
    return (
        <footer className="w-full border-t border-border bg-muted/30 py-12 text-sm text-muted-foreground backdrop-blur-sm">
            <div className="container mx-auto flex flex-col items-center justify-center gap-4 px-4 text-center">
                <div className="flex items-center gap-2">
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
                <p className="text-xs text-muted-foreground">Built in Chennai 🇮🇳 for global accessibility.</p>
                <a href="mailto:support@accessify-ai.com" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    Support: support@accessify-ai.com
                </a>

            </div>
        </footer>
    );
}
