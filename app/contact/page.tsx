import { Suspense } from "react";
import { ContactForm } from "./ContactForm";

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-[#F5F5F7] py-24">
            <div className="container mx-auto px-4">
                <div className="max-w-2xl mx-auto">
                    <div className="mb-12 text-center">
                        <h1 className="text-4xl font-bold tracking-tight text-[#1D1D1F] sm:text-5xl mb-4">Contact Us</h1>
                        <p className="text-lg text-slate-500">
                            Have questions? Send us a message at <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:text-blue-800 font-medium">support@accessify-ai.com</a> or use the form below.
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/60 p-8 sm:p-12">
                        <Suspense fallback={<div className="h-96 animate-pulse bg-slate-50 rounded-lg"></div>}>
                            <ContactForm />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    );
}
