import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Cancellation Policy - Accessify AI",
    description: "Subscription Cancellation, Refunds & Account Management Policy for Accessify AI.",
};

export default function CancellationPolicy() {
    return (
        <div className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto prose prose-slate">
                <h1 className="text-3xl font-bold mb-2 text-slate-900">Accessify AI</h1>
                <p className="text-xl text-slate-600 mb-8">Subscription Cancellation, Refunds & Account Management Policy</p>

                <p className="text-sm text-slate-500 mb-1">Effective Date: January 1, 2026</p>
                <p className="text-sm text-slate-500 mb-1">Version: 1.0</p>
                <p className="text-sm text-slate-500 mb-8">Next Review: July 1, 2026</p>

                <section className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <h3 className="text-lg font-semibold mb-2 text-slate-800">For all cancellation, pause, refund, billing, or account-related requests, contact:</h3>
                    <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline text-lg font-medium">📩 support@accessify-ai.com</a>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">1. Subscription Cancellation</h2>
                    <p className="mb-4 text-slate-600">You may cancel your Accessify AI subscription at any time through your account dashboard or by emailing our support team.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Monthly Billing Plans</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Cancellation timing:</strong> Immediate upon request</li>
                        <li><strong>Access:</strong> Continues until the end of the current billing period</li>
                        <li><strong>Future charges:</strong> No additional charges after cancellation</li>
                        <li><strong>Refunds:</strong> Pro-rata refund for unused days in the billing cycle</li>
                    </ul>
                    <div className="mb-6 p-4 bg-slate-50 rounded-lg text-sm text-slate-700">
                        <strong>Example:</strong> If you cancel on day 15 of a 30-day billing cycle on a $79.99/month plan, you will receive a refund for the remaining 15 days (approximately $40).
                    </div>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Annual Plans (Billed Monthly with Annual Commitment)</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Notice requirement:</strong> 30 days written notice via email</li>
                        <li><strong>Access end date:</strong> 30 days after we receive your notice</li>
                        <li><strong>Discount terms:</strong> Annual plans include a 15% discounted rate in exchange for a 12-month commitment</li>
                        <li><strong>Refunds:</strong> Discounted annual fees are non-refundable</li>
                        <li><strong>Payment obligation:</strong> Charges continue during the 30-day notice period</li>
                    </ul>
                    <p className="mb-2 text-slate-600"><strong>Pause option:</strong> You may pause your subscription for up to 90 days at no cost instead of canceling (see Section 3).</p>
                    <div className="mb-4 p-4 bg-slate-50 rounded-lg text-sm text-slate-700">
                        <strong>Example:</strong> If you cancel in month 8 of an annual plan, access continues through month 9 (notice period). No refund applies to unused discounted months.
                    </div>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">2. Why Annual Plans Require 30 Days’ Notice</h2>
                    <p className="mb-4 text-slate-600">Annual plans offer a 15% discount compared to monthly pricing. The notice period:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Reflects standard B2B SaaS practices</li>
                        <li>Aligns with enterprise budgeting and compliance cycles</li>
                        <li>Allows time for data export and workflow transitions</li>
                        <li>Ensures fair use of discounted pricing</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Monthly Plans</h3>
                    <p className="mb-4 text-slate-600">Monthly subscriptions can be canceled immediately with no notice period.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">3. Pause Your Subscription (Recommended)</h2>
                    <p className="mb-4 text-slate-600">You may pause your subscription once per billing year for up to 90 days, free of charge.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Why Pausing Helps</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Your data and reports remain intact</li>
                        <li>No re-onboarding or reconfiguration required</li>
                        <li>Useful for seasonal or cyclical compliance needs</li>
                        <li>Budget flexibility without losing history</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">How to Pause</h3>
                    <p className="mb-4 text-slate-600">Email <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a> with your account details and desired pause duration. We’ll confirm the pause and resume date.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">4. Refund Policy</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Monthly Plans</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Eligibility:</strong> Pro-rata refund for unused days</li>
                        <li><strong>Calculation:</strong> (Unused Days ÷ Total Days in Billing Period) × Monthly Fee</li>
                        <li><strong>Processing time:</strong> 5–7 business days</li>
                    </ul>
                    <div className="mb-6 p-4 bg-slate-50 rounded-lg text-sm text-slate-700">
                        <strong>Example:</strong> $29.99 plan canceled on day 15 of 30 → approximately $15 refunded.
                    </div>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Annual Plans (With Monthly Billing)</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>No refunds on discounted annual pricing</li>
                        <li>You are charged only for:
                            <ul className="list-disc pl-5 mt-1">
                                <li>Months already used</li>
                                <li>The 30-day notice period</li>
                            </ul>
                        </li>
                    </ul>
                    <div className="mb-4 p-4 bg-slate-50 rounded-lg text-sm text-slate-700">
                        <strong>Example:</strong> Starter Annual at a 15% discounted rate<br />
                        4 months used + 1 notice month<br />
                        Charges apply only for months used and notice period<br />
                        No refund for remaining discounted months
                    </div>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">5. Data Retention & Export</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">After Cancellation</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Data access:</strong> Available for 30 days</li>
                        <li><strong>Export formats:</strong> CSV, JSON, PDF</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Deletion</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>All data is permanently deleted after 30 days</li>
                        <li>We do not retain, reuse, or sell customer data</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">6. During the Notice Period (Annual Plans)</h2>
                    <p className="mb-2 text-slate-600">You retain full access during the notice period:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Run scans</li>
                        <li>View and export reports</li>
                        <li>Access remediation guidance</li>
                        <li>Receive standard support</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">7. Why Immediate Annual Cancellation Isn’t Allowed</h2>
                    <p className="mb-2 text-slate-600">Annual plans are a mutual commitment:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>You receive a 15% discounted price</li>
                        <li>We plan capacity and support accordingly</li>
                    </ul>
                    <p className="mb-4 text-slate-600">This structure aligns with standard B2B SaaS industry practices.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">8. Refund Processing</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Timeline:</strong> 5–7 business days</li>
                        <li><strong>Method:</strong> Original payment method (PayPal)</li>
                        <li><strong>Confirmation:</strong> Email confirmation upon processing</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">9. Special Situations</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Plan Downgrades</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>No notice required</li>
                        <li>Effective next billing cycle</li>
                        <li>Pro-rata credit applied where applicable</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">Account Suspension (Non-Payment)</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Reminders sent after missed payments</li>
                        <li>Suspension after 30 days of non-payment</li>
                        <li>Data retained for 30 days</li>
                        <li>Reactivation requires clearing dues</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">10. Disputes & Exceptions</h2>
                    <p className="mb-2 text-slate-600">If you believe a charge is incorrect:</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li>Email <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></li>
                        <li>Include billing email and subscription details</li>
                    </ul>
                    <p className="mb-4 text-slate-600">We review cases on a best-efforts basis, typically within 3 business days.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">11. Support & Help Desk</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Email:</strong> <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></li>
                        <li><strong>Support hours:</strong> Monday–Friday, 9:00 AM – 5:00 PM (New York City time / ET)</li>
                        <li><strong>Response time:</strong> Typically within 24–48 business hours</li>
                        <li><strong>Support model:</strong> Best-efforts (no guaranteed SLA)</li>
                    </ul>
                </section>

                <div className="mt-8">
                    <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}
