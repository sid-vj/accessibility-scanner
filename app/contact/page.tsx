
import { Suspense } from "react";
import { ContactForm } from "./ContactForm";

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-[#F5F5F7] py-12">
            <div className="container mx-auto max-w-2xl px-4">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-[#1D1D1F]">Contact Us</h1>
                    <p className="mt-2 text-gray-500">We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
                </div>

                <div className="glass-card rounded-2xl p-8">
                    <Suspense fallback={<div>Loading form...</div>}>
                        <ContactForm />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}
