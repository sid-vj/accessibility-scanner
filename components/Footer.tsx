"use client";

import { Logo } from "@/components/Logo";

export function Footer() {
    const currentYear = new Date().getFullYear();
    return (
        <footer className="w-full border-t border-border bg-muted/30 py-12 text-sm text-muted-foreground backdrop-blur-sm">
            <div className="container mx-auto flex flex-col items-center justify-center gap-4 px-4 text-center">
                <div className="flex items-center gap-2">
                    <Logo className="h-6 w-6 shadow-sm rounded-full overflow-hidden" />
                    <span className="font-semibold text-foreground">Accessify AI</span>
                </div>
                <p className="text-xs text-muted-foreground">© {currentYear} Accessify AI. All rights reserved.</p>
                <p className="text-xs text-muted-foreground/80">Built in Chennai 🇮🇳 for global accessibility.</p>
            </div>
        </footer>
    );
}
