import { Features } from "@/components/landing/Features";
import { WaitlistHero } from "@/components/waitlist/WaitlistHero";
import { ContactForm } from "@/components/waitlist/ContactForm";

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

                        <ContactForm />
                    </div>
                </section>
            </main>
        </div>
    );
}

