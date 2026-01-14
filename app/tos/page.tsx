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

                <p className="text-sm text-slate-500 mb-8">Last Updated: January 13, 2026</p>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">1. ACCEPTANCE OF TERMS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">1.1 Binding Agreement</h3>
                    <p className="mb-4 text-slate-600">These Terms of Service ("Terms") constitute a legally binding agreement between <strong>You</strong> ("Customer," "User") and <strong>Accessify AI</strong> ("Provider," "We," "Us"), an entity organized under the laws of India.</p>
                    <p className="mb-4 text-slate-600">By connecting a repository, accessing, or using the Accessify AI platform ("Service"), you confirm that you have read, understood, and agree to be bound by these Terms. <strong>If you do not agree, you must not access or use the Service.</strong></p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">1.2 Authority</h3>
                    <p className="mb-4 text-slate-600">If you use the Service on behalf of a company or organization, you represent that you have the authority to bind that entity to these Terms.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">2. SERVICE DESCRIPTION</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.1 Scope of Service</h3>
                    <p className="mb-2 text-slate-600">Accessify AI is a SaaS platform designed to assist developers in identifying accessibility issues. Features include:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Automated scanning of websites and code repositories (e.g., GitHub).</li>
                        <li>Detection of violations aligned with <strong>WCAG 2.1/2.2</strong> and <strong>EN 301 549 (EU Standards)</strong>.</li>
                        <li>AI-generated remediation recommendations.</li>
                        <li>Dashboards for tracking accessibility posture.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.2 Service Limitations</h3>
                    <p className="mb-2 text-slate-600">Accessify AI provides tools to assist with compliance but <strong>does not guarantee</strong> it. You acknowledge that:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>The Service does not provide legal advice or legal certifications.</li>
                        <li>Compliance with the Americans with Disabilities Act (ADA), European Accessibility Act (EAA), or other laws is your sole responsibility.</li>
                        <li>Automated scans cannot detect 100% of accessibility errors; manual testing is required.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.3 AI Disclaimer</h3>
                    <p className="mb-2 text-slate-600">Our Service utilizes Artificial Intelligence (AI) and Large Language Models (LLMs) to generate remediation suggestions. You acknowledge that:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>AI outputs may be inaccurate, incomplete, or produce "hallucinations."</li>
                        <li><strong>Human Review Required:</strong> You must review and test all AI-generated code before deploying it to production. Accessify AI is not liable for bugs, security vulnerabilities, or breaks in functionality caused by auto-generated code.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">3. SUBSCRIPTION & PAYMENTS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.1 Pricing</h3>
                    <p className="mb-4 text-slate-600">Plans and pricing are displayed on our website. We reserve the right to modify pricing with reasonable notice.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.2 Payment Processing</h3>
                    <p className="mb-4 text-slate-600">Payments are processed via PayPal. By subscribing, you authorize Accessify AI to charge your account on a recurring basis.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.3 Taxes</h3>
                    <p className="mb-2 text-slate-600">Fees are exclusive of taxes.</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>India:</strong> GST will be added where applicable.</li>
                        <li><strong>EU Customers:</strong> You are responsible for applicable VAT. If you provide a valid VAT ID, the Reverse Charge Mechanism will apply. If no VAT ID is provided, we may charge the applicable VAT rate of your country of residence.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.4 Refunds & Right of Withdrawal</h3>
                    <p className="mb-2 text-slate-600"><strong>30-Day Money-Back Guarantee:</strong> You may request a full refund within 30 days of your initial subscription if you are dissatisfied.</p>
                    <p className="mb-4 text-slate-600"><strong>EU Right of Withdrawal Waiver:</strong> By using the Service (starting a scan), you acknowledge that the service has commenced and you waive your statutory right of withdrawal, relying instead on our 30-Day Money-Back Guarantee.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">4. ACCEPTABLE USE & DATA SECURITY</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.1 Prohibited Conduct</h3>
                    <p className="mb-2 text-slate-600">You may not:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Scan repositories or websites you do not own or have explicit permission to test.</li>
                        <li>Reverse engineer the Service.</li>
                        <li>Use the Service to train competing AI models.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.2 Authorization</h3>
                    <p className="mb-4 text-slate-600">You represent that you have full authority to scan all assets submitted to the Service.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">5. SERVICE AVAILABILITY (BEST EFFORTS)</h2>
                    <p className="mb-4 text-slate-600">Accessify AI is provided on a "commercially reasonable best-efforts" basis. We do not guarantee continuous uptime or error-free operation. We are not responsible for outages caused by third-party providers (e.g., GitHub, PayPal, Cloud Providers).</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">6. INTELLECTUAL PROPERTY</h2>
                    <p className="mb-4 text-slate-600">We retain all rights to the Service, software, and algorithms. You retain ownership of your websites, repositories, and the specific reports generated for you.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">7. DATA PROTECTION (GDPR)</h2>
                    <p className="mb-4 text-slate-600">Your use of the Service is governed by our Privacy Policy. To the extent we process Personal Data of EU subjects (e.g., names in git commit logs) on your behalf, we act as the <strong>Data Processor</strong> and you act as the <strong>Data Controller</strong> under the GDPR.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">8. DISCLAIMERS & LIMITATION OF LIABILITY</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">8.1 No Warranty</h3>
                    <p className="mb-4 text-slate-600 uppercase font-bold text-sm">THE SERVICE IS PROVIDED "AS IS." WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">8.2 Limitation of Liability</h3>
                    <p className="mb-4 text-slate-600 uppercase font-bold text-sm">TO THE MAXIMUM EXTENT PERMITTED BY LAW, OUR TOTAL LIABILITY SHALL NOT EXCEED THE FEES PAID BY YOU IN THE 12 MONTHS PRECEDING THE CLAIM.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">8.3 EU Specific Liability</h3>
                    <p className="mb-4 text-slate-600">For customers in the EU: Nothing in these Terms excludes our liability for death/personal injury caused by negligence, fraud, or any other liability that cannot be excluded by law.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">9. INDEMNIFICATION</h2>
                    <p className="mb-4 text-slate-600">You agree to indemnify Accessify AI from claims arising from your use of the Service, your violation of these Terms, or your scanning of unauthorized assets.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">10. GOVERNING LAW</h2>
                    <p className="mb-4 text-slate-600">These Terms are governed by the laws of <strong>India</strong>. Courts in <strong>Chennai</strong> shall have exclusive jurisdiction.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">11. CONTACT</h2>
                    <p className="mb-4 text-slate-600">For support or legal notices, please contact us at:</p>
                    <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline text-lg">📩 support@accessify-ai.com</a>
                </section>

                <div className="mt-8">
                    <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}
