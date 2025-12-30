"use client";

import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function BookDemoPage() {
    useEffect(() => {
        // Dynamically load Calendly script
        const script = document.createElement("script");
        script.src = "https://assets.calendly.com/assets/external/widget.js";
        script.async = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-4">Schedule Your Demo</h1>
                    <p className="text-slate-600">
                        See how Accessify AI can help your team automate accessibility compliance.
                        Pick a time that works best for you.
                    </p>
                </div>

                <div
                    className="calendly-inline-widget w-full h-[700px] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
                    data-url="https://calendly.com/accessifyai/product-demo/"
                />
            </main>
            <Footer />
        </div>
    );
}
