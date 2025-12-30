"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function WaitlistHero() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [company, setCompany] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/waitlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, company }),
            });

            if (res.ok) {
                setSubmitted(true);
            } else if (res.status === 409) {
                setSubmitted(true); // Treat duplicate as success for UX
            } else {
                throw new Error('Something went wrong. Please try again.');
            }
        } catch (err) {
            setError('Failed to join waitlist. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="relative pt-32 pb-24 overflow-hidden bg-white">
            <div className="container-enterprise relative z-10">
                <div className="text-center max-w-4xl mx-auto">
                    {/* Trust Pill */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-8 border border-blue-100">
                        <span className="flex h-2 w-2 rounded-full bg-blue-600"></span>
                        Join the Early Access Program
                    </div>

                    {/* Headline */}
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-[#0F172A] mb-8 leading-[1.1]">
                        Automated Accessibility for <br />
                        <span className="text-blue-600">Everyone.</span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Be among the first to experience the comprehensive platform for continuous accessibility compliance.
                        Sign up now for exclusive early access.
                    </p>

                    {/* Waitlist Form */}
                    <div className="max-w-md mx-auto mb-16">
                        {submitted ? (
                            <div className="p-6 bg-green-50 rounded-xl border border-green-100 text-center animate-in fade-in zoom-in-95 duration-300">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-green-800 mb-2">You're on the list!</h3>
                                <p className="text-green-600">We'll let you know as soon as spots open up for early access.</p>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleSubmit}
                                className="flex flex-col gap-4 p-6 bg-white rounded-2xl shadow-xl border border-slate-100"
                            >
                                {error && (
                                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                                        {error}
                                    </div>
                                )}
                                <div className="text-left">
                                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        id="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                                        placeholder="Jane Doe"
                                    />
                                </div>
                                <div className="text-left">
                                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Work Email</label>
                                    <input
                                        type="email"
                                        id="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                                        placeholder="jane@company.com"
                                    />
                                </div>
                                <div className="text-left">
                                    <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1">Company (Optional)</label>
                                    <input
                                        type="text"
                                        id="company"
                                        value={company}
                                        onChange={(e) => setCompany(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                                        placeholder="Acme Inc."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full mt-2 inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#0071E3] text-white rounded-lg font-semibold hover:bg-[#0077ED] transition-colors shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Joining...' : 'Join the Waitlist'}
                                    {!loading && <ArrowRight className="w-4 h-4" />}
                                </button>
                            </form>
                        )}
                    </div>

                    {/* Trust Signals */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-center gap-4 md:gap-8 text-sm text-slate-500 font-medium w-fit mx-auto">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                            <span>Priority Access</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                            <span>Founder Onboarding</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                            <span>Lock-in Early Pricing</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
