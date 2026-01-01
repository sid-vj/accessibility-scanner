import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Privacy Policy - Accessify AI",
    description: "Privacy Policy for Accessify AI usage.",
};

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto prose prose-slate">
                <h1 className="text-3xl font-bold mb-2 text-slate-900">PRIVACY POLICY</h1>
                <p className="text-xl text-slate-600 mb-8">Accessify AI</p>

                <p className="text-sm text-slate-500 mb-1">Last Updated: January 1, 2026</p>
                <p className="text-sm text-slate-500 mb-8">Effective Date: January 1, 2026</p>

                <section className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <h3 className="text-lg font-semibold mb-2 text-slate-800">Contact (All Privacy, Legal & Support Requests):</h3>
                    <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline text-lg font-medium">📩 support@accessify-ai.com</a>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">1. INTRODUCTION</h2>
                    <p className="mb-4 text-slate-600">Accessify AI ({"“Accessify AI,” “we,” “us,” or “our”"}) provides a software-as-a-service (SaaS) platform that helps organizations identify potential web accessibility issues aligned with accessibility standards such as WCAG.</p>
                    <p className="mb-4 text-slate-600">This Privacy Policy explains how we collect, use, disclose, and protect information when you access or use our website, application, APIs, and related services (collectively, the {"“Services”"}).</p>
                    <p className="mb-4 text-slate-600">We are an India-based service (entity under incorporation) and serve customers globally. We process personal data in accordance with applicable data protection laws, including the GDPR and CCPA/CPRA where applicable.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">2. DEFINITIONS</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-2">
                        <li><strong>Personal Data / Personal Information:</strong> Information that identifies or can reasonably be linked to an individual.</li>
                        <li><strong>Customer:</strong> An individual or organization using Accessify AI.</li>
                        <li><strong>Controller:</strong> The party determining the purposes and means of processing personal data (typically you).</li>
                        <li><strong>Processor:</strong> The party processing data on behalf of the controller (Accessify AI).</li>
                        <li><strong>Subprocessor:</strong> A third-party service provider assisting us in delivering the Services.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">3. INFORMATION WE COLLECT</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.1 Information You Provide</h3>
                    <p className="mb-2 text-slate-600">When you register or use the Services, we may collect:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Account Information:</strong> Name, email address, organization name, role</li>
                        <li><strong>Authentication Data:</strong> Managed via Clerk (we do not store passwords)</li>
                        <li><strong>Billing Information:</strong> Billing email and transaction metadata (processed by PayPal)</li>
                        <li><strong>Usage Data:</strong> Scan history, reports, configuration settings</li>
                        <li><strong>Communications:</strong> Emails or messages sent to our support team</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.2 Information Collected Automatically</h3>
                    <p className="mb-2 text-slate-600">We automatically collect limited technical data, including:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>IP address</li>
                        <li>Browser and device type</li>
                        <li>Log data (timestamps, actions taken in the app)</li>
                        <li>Error and performance data</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.3 GitHub Integration Data (If Enabled)</h3>
                    <p className="mb-2 text-slate-600">If you connect GitHub:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Repository metadata you explicitly authorize</li>
                        <li>File paths and limited code snippets only where accessibility issues are detected</li>
                    </ul>
                    <p className="mb-4 mt-2 p-2 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 text-sm">⚠️ We do NOT clone or store full repositories.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">3.4 What We Do NOT Collect</h3>
                    <p className="mb-2 text-slate-600">We do not intentionally collect:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>End-user data from your website visitors</li>
                        <li>Passwords, private keys, or secrets</li>
                        <li>Payment card numbers</li>
                        <li>Sensitive personal data (health, biometric, etc.)</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">4. HOW WE USE INFORMATION (LEGAL BASIS)</h2>
                    <p className="mb-4 text-slate-600">We process personal data only for legitimate purposes, including:</p>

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
                                    <td className="px-6 py-4 text-slate-600">Contractual necessity</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Account management & support</td>
                                    <td className="px-6 py-4 text-slate-600">Contractual necessity</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Billing & payments</td>
                                    <td className="px-6 py-4 text-slate-600">Legal obligation</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Security & abuse prevention</td>
                                    <td className="px-6 py-4 text-slate-600">Legitimate interest</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Product improvement (aggregated/anonymized)</td>
                                    <td className="px-6 py-4 text-slate-600">Legitimate interest</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Legal compliance</td>
                                    <td className="px-6 py-4 text-slate-600">Legal obligation</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p className="mb-4 text-slate-600">We do not sell personal data and do not use your data for advertising.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">5. DATA SHARING & SUBPROCESSORS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">5.1 Approved Subprocessors</h3>
                    <p className="mb-4 text-slate-600">We use the following subprocessors strictly to operate the Service:</p>
                    <div className="overflow-x-auto mb-6">
                        <table className="min-w-full text-left text-sm whitespace-nowrap">
                            <thead className="uppercase tracking-wider border-b-2 border-slate-200">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-slate-800 font-bold">Provider</th>
                                    <th scope="col" className="px-6 py-4 text-slate-800 font-bold">Purpose</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Vercel</td>
                                    <td className="px-6 py-4 text-slate-600">Application hosting</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Supabase</td>
                                    <td className="px-6 py-4 text-slate-600">Database & storage</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Clerk</td>
                                    <td className="px-6 py-4 text-slate-600">Authentication</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">PayPal</td>
                                    <td className="px-6 py-4 text-slate-600">Payment processing</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">GitHub</td>
                                    <td className="px-6 py-4 text-slate-600">Repository scanning (only if connected)</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <p className="mb-2 text-slate-600">All subprocessors are contractually required to:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Process data only as instructed</li>
                        <li>Maintain reasonable security controls</li>
                        <li>Notify us of security incidents</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">5.2 We Do NOT Share Data With</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Advertisers</li>
                        <li>Data brokers</li>
                        <li>Competitors</li>
                        <li>Marketing partners</li>
                    </ul>
                    <p className="mb-4 text-slate-600">Except where required by law.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">6. DATA SECURITY (BEST-EFFORTS)</h2>
                    <p className="mb-2 text-slate-600">We implement commercially reasonable security measures, including:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Encryption in transit (HTTPS/TLS)</li>
                        <li>Access controls and role-based permissions</li>
                        <li>Secure cloud infrastructure</li>
                        <li>Logging and monitoring</li>
                    </ul>
                    <p className="mb-4 mt-2 p-2 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 text-sm">⚠️ No system is 100% secure. We do not guarantee absolute security.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">7. DATA RETENTION</h2>
                    <div className="overflow-x-auto mb-6">
                        <table className="min-w-full text-left text-sm whitespace-nowrap">
                            <thead className="uppercase tracking-wider border-b-2 border-slate-200">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-slate-800 font-bold">Data Type</th>
                                    <th scope="col" className="px-6 py-4 text-slate-800 font-bold">Retention</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Account data</td>
                                    <td className="px-6 py-4 text-slate-600">Active subscription + 30 days</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Scan results</td>
                                    <td className="px-6 py-4 text-slate-600">Active subscription + 30 days</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Logs</td>
                                    <td className="px-6 py-4 text-slate-600">Up to 90 days</td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 text-slate-600">Billing records</td>
                                    <td className="px-6 py-4 text-slate-600">As required by law</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p className="mb-4 text-slate-600">Data is deleted or anonymized after the retention period unless legally required otherwise.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">8. INTERNATIONAL DATA TRANSFERS</h2>
                    <p className="mb-2 text-slate-600">Our infrastructure may process data outside your country.</p>
                    <p className="mb-2 text-slate-600">Where required (e.g., EU data), we rely on:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Standard Contractual Clauses (SCCs)</li>
                        <li>Encryption and access controls</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">9. YOUR RIGHTS</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">9.1 GDPR (Where Applicable)</h3>
                    <p className="mb-2 text-slate-600">You may have the right to:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Access your data</li>
                        <li>Correct inaccuracies</li>
                        <li>Request deletion</li>
                        <li>Restrict or object to processing</li>
                        <li>Data portability</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">9.2 CCPA / CPRA (Where Applicable)</h3>
                    <p className="mb-2 text-slate-600">You may have the right to:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Know what data we collect</li>
                        <li>Request deletion</li>
                        <li>Correct inaccurate data</li>
                        <li>Non-discrimination for exercising rights</li>
                    </ul>

                    <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                        <p className="font-medium text-slate-800">📩 All requests: <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></p>
                        <p className="text-sm text-slate-600 mt-1">We respond within legally required timelines.</p>
                    </div>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">10. COOKIES</h2>
                    <p className="mb-2 text-slate-600">We use:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Essential cookies (authentication, security)</li>
                        <li>Limited analytics (optional)</li>
                    </ul>
                    <p className="mb-4 text-slate-600">You may control cookies via your browser settings.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">11. CHILDREN’S PRIVACY</h2>
                    <p className="mb-2 text-slate-600">The Services are not intended for children under 18.</p>
                    <p className="mb-4 text-slate-600">We do not knowingly collect data from minors.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">12. DATA PROCESSING AGREEMENT (DPA)</h2>
                    <p className="mb-4 text-slate-600">If required under GDPR or enterprise procurement, a DPA is available on request.</p>
                    <p className="text-slate-600">📩 Contact: <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">13. LEGAL DISCLOSURES</h2>
                    <p className="mb-2 text-slate-600">We may disclose data if required by:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Law, regulation, or court order</li>
                        <li>Government or law enforcement request</li>
                    </ul>
                    <p className="mb-4 text-slate-600">We will notify you where legally permitted.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">14. CHANGES TO THIS POLICY</h2>
                    <p className="mb-2 text-slate-600">We may update this Privacy Policy periodically.</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Material changes → advance notice where feasible</li>
                        <li>Continued use = acceptance of updated policy</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">15. CONTACT</h2>
                    <p className="mb-4 text-slate-600">All privacy, data, and legal requests must be sent to:</p>
                    <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline text-lg">📩 support@accessify-ai.com</a>
                </section>

                <div className="mt-8">
                    <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}
