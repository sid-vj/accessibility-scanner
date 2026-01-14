import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Privacy Policy - Accessify AI",
    description: "Privacy Policy for Accessify AI - How we collect, use, and protect your data.",
};

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto prose prose-slate">
                <h1 className="text-3xl font-bold mb-2 text-slate-900">PRIVACY POLICY</h1>

                <p className="text-sm text-slate-500 mb-1"><strong>Last Updated:</strong> January 13, 2026</p>
                <p className="text-sm text-slate-500 mb-8"><strong>Effective Date:</strong> January 13, 2026</p>

                <section className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <h3 className="text-lg font-semibold mb-2 text-slate-800">Contact (All Privacy, Legal & Support Requests):</h3>
                    <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline text-lg font-medium">📩 support@accessify-ai.com</a>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">1. INTRODUCTION</h2>
                    <p className="mb-4 text-slate-600"><strong>Accessify AI</strong> ("we," "us," or "our") provides a software-as-a-service (SaaS) platform that helps organizations identify web accessibility issues aligned with standards such as <strong>WCAG</strong> and <strong>EN 301 549</strong>.</p>
                    <p className="mb-4 text-slate-600">This Privacy Policy explains how we collect, use, disclose, and protect information when you access or use our website, application, APIs, and related services (collectively, the "Services").</p>
                    <p className="mb-4 text-slate-600">We are an India-based entity serving customers globally. We process personal data in accordance with applicable data protection laws, including the <strong>General Data Protection Regulation (GDPR)</strong> and <strong>CCPA/CPRA</strong>.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">2. DEFINITIONS</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-2">
                        <li><strong>Personal Data:</strong> Information that identifies or can reasonably be linked to an individual.</li>
                        <li><strong>Customer:</strong> The individual or organization using Accessify AI.</li>
                        <li><strong>Controller:</strong> The party determining the purposes and means of processing personal data (typically You, the Customer).</li>
                        <li><strong>Processor:</strong> The party processing data on behalf of the controller (Accessify AI).</li>
                        <li><strong>Subprocessor:</strong> A third-party service provider assisting us in delivering the Services.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">3. INFORMATION WE COLLECT</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.1 Information You Provide</h3>
                    <p className="mb-2 text-slate-600">When you register or use the Services, we may collect:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Account Information:</strong> Name, email address, organization name, role.</li>
                        <li><strong>Authentication Data:</strong> Managed via Clerk (we do not store passwords).</li>
                        <li><strong>Billing Information:</strong> Billing email, Tax/VAT IDs, and transaction metadata (payments are processed by PayPal; we do not store card details).</li>
                        <li><strong>Usage Data:</strong> Scan history, reports, and configuration settings.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.2 Information Collected Automatically</h3>
                    <p className="mb-2 text-slate-600">We automatically collect limited technical data, including:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>IP address</li>
                        <li>Browser and device type</li>
                        <li>Log data (timestamps, actions taken in the app)</li>
                        <li>Error and performance metrics</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.3 GitHub & Code Repository Data</h3>
                    <p className="mb-2 text-slate-600">If you connect a repository (e.g., GitHub), we process:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Metadata:</strong> Repository names, branch names, and commit history (which may contain committer names/emails).</li>
                        <li><strong>Code Snippets:</strong> We temporarily process file paths and code snippets <em>only</em> where accessibility issues are detected.</li>
                    </ul>
                    <div className="mb-4 mt-2 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 text-sm">
                        <p className="font-medium">⚠️ Privacy Guarantee:</p>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                            <li>We do <strong>NOT</strong> clone or store your full repository permanently.</li>
                            <li>We do <strong>NOT</strong> use your proprietary code to train our public AI models.</li>
                        </ul>
                    </div>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.4 AI Interactions</h3>
                    <p className="mb-4 text-slate-600">When you use our AI remediation features, the code snippets involved in the specific accessibility violation are sent to our LLM provider for analysis. This data is not used by the provider to train their models.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.5 What We Do NOT Collect</h3>
                    <p className="mb-2 text-slate-600">We do not intentionally collect:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>End-user data from your website visitors.</li>
                        <li>Passwords, private keys, or API secrets (we filter these out of scans).</li>
                        <li>Sensitive personal data (health, biometric, etc.).</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">4. HOW WE USE INFORMATION (LEGAL BASIS)</h2>
                    <p className="mb-4 text-slate-600">We process personal data only for legitimate purposes:</p>

                    <div className="overflow-x-auto mb-6">
                        <table className="min-w-full text-left text-sm whitespace-nowrap">
                            <thead className="uppercase tracking-wider border-b-2 border-slate-200">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-slate-800 font-bold">Purpose</th>
                                    <th scope="col" className="px-6 py-4 text-slate-800 font-bold">Legal Basis</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Providing the Services</td>
                                    <td className="px-6 py-4 text-slate-600">Contractual Necessity</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Generating AI Fixes</td>
                                    <td className="px-6 py-4 text-slate-600">Contractual Necessity</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Account Management</td>
                                    <td className="px-6 py-4 text-slate-600">Contractual Necessity</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Billing & Tax Compliance</td>
                                    <td className="px-6 py-4 text-slate-600">Legal Obligation</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Security & Abuse Prevention</td>
                                    <td className="px-6 py-4 text-slate-600">Legitimate Interest</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Product Improvement</td>
                                    <td className="px-6 py-4 text-slate-600">Legitimate Interest (Aggregated Data)</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p className="mb-4 text-slate-600">We do <strong>not</strong> sell personal data and do not use your data for third-party advertising.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">5. DATA SHARING & SUBPROCESSORS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">5.1 Approved Subprocessors</h3>
                    <p className="mb-4 text-slate-600">We use the following subprocessors strictly to operate the Service:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-2">
                        <li><strong>Vercel:</strong> Application hosting & Edge Functions</li>
                        <li><strong>Supabase:</strong> Database & encrypted storage</li>
                        <li><strong>Clerk:</strong> Authentication & Identity Management</li>
                        <li><strong>PayPal:</strong> Payment processing & Fraud detection</li>
                        <li><strong>OpenAI / Anthropic:</strong> Large Language Model (LLM) for code analysis (via API with Zero-Retention policy)</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">5.2 Data Sharing Restrictions</h3>
                    <p className="mb-2 text-slate-600">All subprocessors are contractually required to:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Process data only as instructed.</li>
                        <li>Maintain industry-standard security controls.</li>
                        <li>Notify us immediately of any security incidents.</li>
                    </ul>
                    <p className="mb-4 text-slate-600">We do <strong>NOT</strong> share data with data brokers, advertisers, or marketing partners.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">6. DATA SECURITY</h2>
                    <p className="mb-2 text-slate-600">We implement commercially reasonable security measures, including:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Encryption:</strong> Data is encrypted in transit (TLS 1.2+) and at rest (AES-256).</li>
                        <li><strong>Access Controls:</strong> Strict role-based access for our internal team.</li>
                        <li><strong>Ephemeral Processing:</strong> Code snippets sent for analysis are discarded after the session.</li>
                    </ul>
                    <p className="mb-4 mt-2 p-2 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 text-sm">⚠️ <em>Disclaimer: No system is 100% secure. We cannot guarantee absolute security against sophisticated cyber-attacks.</em></p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">7. DATA RETENTION</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-2">
                        <li><strong>Account Data:</strong> Retained for the life of your account + 30 days after deletion.</li>
                        <li><strong>Scan Results:</strong> Retained for the active subscription period.</li>
                        <li><strong>Logs:</strong> Retained for up to 90 days for debugging.</li>
                        <li><strong>Billing Records:</strong> Retained for 7+ years as required by tax laws.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">8. INTERNATIONAL DATA TRANSFERS</h2>
                    <p className="mb-2 text-slate-600">Our infrastructure is cloud-native and may process data globally.</p>
                    <p className="mb-2 text-slate-600">For users in the <strong>EEA/UK</strong>:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>We rely on <strong>Standard Contractual Clauses (SCCs)</strong> for data transfers to non-adequate jurisdictions.</li>
                        <li>We ensure all US-based subprocessors (like Clerk/Supabase) are Data Privacy Framework certified or use SCCs.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">9. YOUR RIGHTS (GDPR & GLOBAL)</h2>
                    <p className="mb-2 text-slate-600">Regardless of your location, you have the right to:</p>
                    <ol className="list-decimal pl-5 mb-4 text-slate-600 space-y-2">
                        <li><strong>Access:</strong> Request a copy of the data we hold about you.</li>
                        <li><strong>Rectification:</strong> Correct inaccurate data.</li>
                        <li><strong>Deletion:</strong> Request full account deletion ("Right to be Forgotten").</li>
                        <li><strong>Portability:</strong> Export your scan reports and account data.</li>
                        <li><strong>Restriction:</strong> Object to specific processing activities.</li>
                    </ol>
                    <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                        <p className="font-medium text-slate-800">📩 To exercise these rights: Email <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></p>
                        <p className="text-sm text-slate-600 mt-1">We respond within 30 days.</p>
                    </div>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">10. COOKIES & TRACKING</h2>
                    <p className="mb-2 text-slate-600">We use:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Essential Cookies:</strong> For authentication (Clerk) and security. These cannot be disabled.</li>
                        <li><strong>Analytics:</strong> We use minimal, privacy-focused analytics to track product usage. You can opt-out via your browser settings.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">11. CHILDREN'S PRIVACY</h2>
                    <p className="mb-4 text-slate-600">The Services are B2B and not intended for children under 18. We do not knowingly collect data from minors.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">12. DATA PROCESSING AGREEMENT (DPA)</h2>
                    <p className="mb-4 text-slate-600">For Enterprise customers or EU entities requiring a formal DPA, our standard DPA is available upon request and is incorporated by reference for all EU customers.</p>
                    <p className="text-slate-600">📩 <strong>Request DPA:</strong> <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">13. CHANGES TO THIS POLICY</h2>
                    <p className="mb-2 text-slate-600">We may update this Privacy Policy periodically.</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Minor Changes:</strong> Effective immediately upon posting.</li>
                        <li><strong>Material Changes:</strong> We will notify you via email or in-app notification 14 days prior to the change.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">14. CONTACT</h2>
                    <p className="mb-4 text-slate-600">For all privacy, data protection, and legal inquiries, please contact:</p>
                    <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="font-semibold text-slate-800">Accessify AI Compliance Team</p>
                        <p className="text-slate-600 mt-1"><strong>Email:</strong> <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></p>
                        <p className="text-slate-600"><strong>Location:</strong> Chennai, India</p>
                    </div>
                </section>

                <div className="mt-8">
                    <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}
