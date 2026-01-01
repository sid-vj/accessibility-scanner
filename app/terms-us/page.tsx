import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Terms of Service - Accessify AI",
    description: "Terms of Service for Accessify AI usage.",
};

export default function TermsOfService() {
    return (
        <div className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto prose prose-slate">
                <h1 className="text-3xl font-bold mb-2 text-slate-900">TERMS OF SERVICE</h1>
                <p className="text-xl text-slate-600 mb-8">Accessify AI</p>

                <p className="text-sm text-slate-500 mb-8">Last Updated: January 1, 2026</p>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">1. ACCEPTANCE OF TERMS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">1.1 Binding Agreement</h3>
                    <p className="mb-4 text-slate-600">These Terms of Service ({"Terms"}) constitute a legally binding agreement between:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-2">
                        <li><strong>You / Customer:</strong> The individual or legal entity accessing or using the Service</li>
                        <li><strong>Us / Provider:</strong> Accessify AI, an India-based software service (entity under incorporation)</li>
                    </ul>
                    <p className="mb-4 text-slate-600">By accessing or using Accessify AI (the {"Service"}), you confirm that you have read, understood, and agree to be bound by these Terms.</p>
                    <p className="mb-4 font-medium text-slate-700">If you do not agree, you must not access or use the Service.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">1.2 Authority</h3>
                    <p className="mb-4 text-slate-600">If you use the Service on behalf of an organization, you represent that you have authority to bind that organization to these Terms.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">1.3 Order of Precedence</h3>
                    <p className="mb-2 text-slate-600">If there is a conflict between documents, the following order applies:</p>
                    <ol className="list-decimal pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Order Form or Enterprise Agreement (if any)</li>
                        <li>Data Processing Agreement (DPA), if executed</li>
                        <li>Privacy Policy</li>
                        <li>These Terms</li>
                    </ol>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">2. SERVICE DESCRIPTION</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.1 What Accessify AI Does</h3>
                    <p className="mb-2 text-slate-600">Accessify AI is a software-as-a-service (SaaS) platform that provides:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Automated scanning of websites and repositories for accessibility issues</li>
                        <li>Detection of potential accessibility violations aligned with WCAG standards</li>
                        <li>AI-generated remediation recommendations</li>
                        <li>GitHub-based continuous scanning (where enabled)</li>
                        <li>Dashboards for tracking accessibility posture</li>
                        <li>Historical reporting and analytics</li>
                        <li>API access for eligible plans</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.2 What Accessify AI Does NOT Do</h3>
                    <p className="mb-2 text-slate-600">Accessify AI does not:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Guarantee full accessibility or legal compliance</li>
                        <li>Provide legal advice or legal certifications</li>
                        <li>Automatically fix or deploy code changes</li>
                        <li>Replace professional accessibility audits</li>
                    </ul>
                    <p className="mb-4 text-slate-600">All outputs are informational only. You remain responsible for compliance decisions.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.3 Scope of Service</h3>
                    <p className="mb-2 text-slate-600">Features and limits depend on your subscription plan and may include:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Web and repository scanning</li>
                        <li>Violation reports mapped to WCAG criteria</li>
                        <li>AI-assisted remediation guidance</li>
                        <li>Team dashboards and access controls</li>
                        <li>Email notifications</li>
                        <li>Historical issue tracking</li>
                        <li>API usage</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">3. SUBSCRIPTION, BILLING & PAYMENTS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.1 Plans & Pricing</h3>
                    <p className="mb-4 text-slate-600">Accessify AI offers Free, Starter, Professional, and Enterprise plans. Pricing, features, and limits are displayed on our website or defined in an Order Form. We may modify plans or pricing with reasonable notice.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.2 Payment Processing (PayPal)</h3>
                    <p className="mb-4 text-slate-600">All payments are processed exclusively via PayPal. By subscribing, you authorize Accessify AI to charge your PayPal account on a recurring basis according to your selected plan. We do not store payment credentials.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.3 Billing Cycle</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Monthly plans are billed monthly in advance</li>
                        <li>Annual plans (if offered) are billed annually in advance</li>
                        <li>Subscriptions renew automatically unless canceled before renewal</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.4 Late Payments</h3>
                    <p className="mb-2 text-slate-600">If payment is not received when due, we may suspend or restrict access to the Service.</p>
                    <p className="mb-2 text-slate-600"><strong>Interest on Overdue Amounts:</strong> Any overdue amounts shall accrue interest at 1.5% per week, calculated weekly from the due date until paid in full, or the maximum rate permitted by applicable law (whichever is lower).</p>
                    <p className="mb-4 text-slate-600">You are responsible for reasonable costs incurred in collecting overdue amounts where permitted by law.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.5 Refund Policy</h3>
                    <div className="mb-4 text-slate-600">
                        <p className="mb-1"><strong>Within 30 days of initial subscription:</strong> You may request a full refund if dissatisfied with the Service.</p>
                        <p className="mb-2"><strong>After 30 days:</strong> Refunds are provided only if Accessify AI terminates the Service without cause. Such refunds will be prorated for the unused portion of the subscription term.</p>
                    </div>
                    <p className="mb-2 text-slate-600">No refunds will be issued for:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Violations of these Terms or Acceptable Use rules</li>
                        <li>Suspensions or terminations due to misuse or unlawful activity</li>
                        <li>Unused scans, credits, or partial billing periods</li>
                        <li>Voluntary cancellation by the Customer</li>
                    </ul>
                    <p className="mb-4 text-slate-600"><strong>Refund Timeline:</strong> Approved refunds will be processed within 5–10 business days via PayPal.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.6 Taxes</h3>
                    <p className="mb-4 text-slate-600">All fees are exclusive of taxes. You are responsible for all applicable taxes, including VAT, GST, sales tax, or withholding taxes.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">4. ACCEPTABLE USE & RESTRICTIONS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.1 Prohibited Conduct</h3>
                    <p className="mb-2 text-slate-600">You may not:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Scan websites or repositories you do not own or control</li>
                        <li>Use the Service for unlawful purposes</li>
                        <li>Reverse engineer, decompile, or copy the Service</li>
                        <li>Bypass usage limits or safeguards</li>
                        <li>Scrape, resell, or sublicense the Service</li>
                        <li>Interfere with system security or performance</li>
                        <li>Create fake or automated accounts</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.2 Authorization</h3>
                    <p className="mb-4 text-slate-600">You represent that you have full authority to scan all assets submitted to the Service.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">5. USER RESPONSIBILITIES & ACCOUNT SECURITY</h2>
                    <p className="mb-2 text-slate-600">You are responsible for:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Maintaining credential confidentiality</li>
                        <li>All activity under your account</li>
                        <li>Actions of team members</li>
                        <li>Ensuring lawful and authorized use</li>
                        <li>Reviewing scan outputs before implementation</li>
                    </ul>
                    <p className="mb-4 text-slate-600">You must promptly notify us of any unauthorized access.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">6. SERVICE AVAILABILITY & SUPPORT (BEST EFFORTS)</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">6.1 Best-Efforts Availability</h3>
                    <p className="mb-2 text-slate-600">Accessify AI is provided on a commercially reasonable best-efforts basis.</p>
                    <p className="mb-2 text-slate-600">We do not guarantee:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Any specific uptime percentage</li>
                        <li>Continuous or uninterrupted availability</li>
                        <li>Error-free operation</li>
                    </ul>
                    <p className="mb-2 text-slate-600">Service availability may be affected by:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Maintenance</li>
                        <li>Infrastructure issues</li>
                        <li>Third-party outages (GitHub, PayPal, hosting providers)</li>
                        <li>Force majeure events</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">7. INTELLECTUAL PROPERTY RIGHTS</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>We retain all rights to the Service, software, algorithms, documentation, and improvements.</li>
                        <li>You retain ownership of your websites, repositories, and scan reports.</li>
                        <li>You receive a limited, non-exclusive, non-transferable license to use the Service during your subscription.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">8. DISCLAIMERS & LIMITATION OF LIABILITY</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">8.1 No Warranty</h3>
                    <p className="mb-4 text-slate-600 uppercase font-bold text-sm">THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE.” WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">8.2 Limitation of Liability</h3>
                    <p className="mb-4 text-slate-600 uppercase font-bold text-sm">TO THE MAXIMUM EXTENT PERMITTED BY LAW, OUR TOTAL LIABILITY SHALL NOT EXCEED THE FEES PAID BY YOU IN THE 12 MONTHS PRECEDING THE CLAIM. WE ARE NOT LIABLE FOR INDIRECT, INCIDENTAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LEGAL PENALTIES OR LOST PROFITS.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">9. INDEMNIFICATION</h2>
                    <p className="mb-2 text-slate-600">You agree to indemnify and hold harmless Accessify AI from claims arising from:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Your use of the Service</li>
                        <li>Assets you scan</li>
                        <li>Violations of these Terms or applicable law</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">10. TERMINATION & SUSPENSION</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>You may cancel anytime via your account.</li>
                        <li>We may suspend or terminate access for violations, non-payment, security risks, or legal requirements.</li>
                        <li>Upon termination, access ends and data may be deleted after a reasonable period.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">11. PRIVACY & DATA PROTECTION</h2>
                    <p className="mb-4 text-slate-600">Your use of the Service is governed by our Privacy Policy and any applicable Data Processing Agreement.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">12. THIRD-PARTY SERVICES</h2>
                    <p className="mb-4 text-slate-600">The Service integrates with third-party providers including GitHub, PayPal, and cloud infrastructure. We are not responsible for third-party outages or changes.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">13. GOVERNING LAW & DISPUTE RESOLUTION</h2>
                    <p className="mb-4 text-slate-600">These Terms are governed by the laws of India. Courts in India shall have exclusive jurisdiction. Parties agree to attempt informal resolution before legal action.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">14. CHANGES TO TERMS</h2>
                    <p className="mb-4 text-slate-600">We may update these Terms with reasonable notice. Continued use constitutes acceptance.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">15. CONTACT</h2>
                    <p className="mb-4 text-slate-600">All communications must be sent to:</p>
                    <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline text-lg">📩 support@accessify-ai.com</a>
                </section>

                <section className="border-t pt-8 mt-12 bg-slate-50 p-6 rounded-lg">
                    <h2 className="text-xl font-bold mb-4 text-slate-900">ACKNOWLEDGMENT</h2>
                    <p className="text-slate-700">By using Accessify AI, you acknowledge that you have read, understood, and agreed to these Terms and accept the limitations described.</p>
                </section>

                <div className="mt-8">
                    <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}
