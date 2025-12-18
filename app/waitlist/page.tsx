import { Features } from "@/components/landing/Features";
import { WaitlistHero } from "@/components/waitlist/WaitlistHero";

export default function WaitlistPage() {
    return (
        <div className="min-h-screen bg-slate-50">
            <main>
                <WaitlistHero />
                <Features />

                {/* Contact Form Section */}
                <section className="py-16 bg-white border-t border-slate-200">
                    <div className="container mx-auto px-4 max-w-lg">
                        <div className="text-center mb-10">
                            <h3 className="text-3xl font-bold text-[#0F172A] mb-4">Get in Touch</h3>
                            <p className="text-slate-500">
                                Have questions or want to schedule a demo? We'd love to hear from you.
                            </p>
                        </div>

                        <form
                            action="https://formsubmit.co/siddarth.vijayanand.7@gmail.com"
                            method="POST"
                            className="flex flex-col gap-5 p-8 bg-slate-50 rounded-2xl shadow-sm border border-slate-100"
                        >
                            {/* FormSubmit configuration */}
                            <input type="hidden" name="_subject" value="New Contact from Waitlist Page" />
                            <input type="hidden" name="_captcha" value="false" />
                            <div>
                                <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    id="contact-name"
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                                    placeholder="Your name"
                                />
                            </div>
                            <div>
                                <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    id="contact-email"
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                                    placeholder="you@company.com"
                                />
                            </div>
                            <div>
                                <label htmlFor="contact-company" className="block text-sm font-medium text-slate-700 mb-2">Company</label>
                                <input
                                    type="text"
                                    name="company"
                                    id="contact-company"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                                    placeholder="Your company (optional)"
                                />
                            </div>
                            <div>
                                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 mb-2">Message</label>
                                <textarea
                                    name="message"
                                    id="contact-message"
                                    rows={4}
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all resize-none"
                                    placeholder="Tell us about your accessibility needs..."
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#0F172A] text-white rounded-lg font-semibold hover:bg-slate-800 transition-colors shadow-sm"
                            >
                                Send Message
                            </button>
                        </form>

                        <p className="text-center text-sm text-slate-400 mt-6">
                            Or email us directly at <a href="mailto:siddarth.vijayanand.7@gmail.com" className="text-blue-600 hover:underline">siddarth.vijayanand.7@gmail.com</a>
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}
