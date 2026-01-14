import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Cancellation, Refund & Account Policy - Accessify AI",
    description: "Cancellation, Refund & Account Policy for Accessify AI subscriptions.",
};

export default function CancellationPolicy() {
    return (
        <div className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto prose prose-slate">
                <h1 className="text-3xl font-bold mb-2 text-slate-900">CANCELLATION, REFUND & ACCOUNT POLICY</h1>

                <p className="text-sm text-slate-500 mb-8"><strong>Effective Date:</strong> January 13, 2026</p>

                <section className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <h3 className="text-lg font-semibold mb-2 text-slate-800">Contact for Billing & Cancellations:</h3>
                    <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline text-lg font-medium">📩 support@accessify-ai.com</a>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">1. OVERVIEW & EU RIGHT OF WITHDRAWAL</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">1.1 General Policy</h3>
                    <p className="mb-4 text-slate-600">Accessify AI offers a flexible subscription model. You may cancel your subscription at any time via your <strong>Account Dashboard</strong>.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">1.2 EU Customers: Right of Withdrawal</h3>
                    <p className="mb-2 text-slate-600">Under EU Consumer Law, consumers typically have a 14-day "Right of Withdrawal" for digital services.</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-2">
                        <li><strong>Waiver:</strong> By using Accessify AI (running a scan or accessing reports) immediately after purchase, you acknowledge that the service has been fully performed and you strictly <strong>waive</strong> your statutory 14-day right of withdrawal.</li>
                        <li><strong>Our Replacement Guarantee:</strong> In place of this statutory right, we offer a global <strong>30-Day Money-Back Guarantee</strong> to all customers (see Section 4).</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">2. CANCELLATION POLICY</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.1 Monthly Plans</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Notice:</strong> No notice required. You may cancel immediately.</li>
                        <li><strong>Effect:</strong> Your access will continue until the end of the current billing cycle.</li>
                        <li><strong>Refunds:</strong> We do not offer pro-rata refunds for partial months. You will not be charged again, and your subscription will expire automatically at the end of the period.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">2.2 Annual Plans (Billed Monthly or Upfront)</h3>
                    <p className="mb-2 text-slate-600">Annual plans include a <strong>15% discount</strong> in exchange for a 12-month commitment.</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Notice Requirement:</strong> You must provide <strong>30 days' notice</strong> to cancel an annual commitment early.</li>
                        <li><strong>Early Termination:</strong> If you cancel before the 12-month term is over, you are responsible for the charges during the 30-day notice period.</li>
                        <li><strong>Access:</strong> Access continues through the end of the notice period.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">3. PAUSE YOUR SUBSCRIPTION (Churn Prevention)</h2>
                    <p className="mb-4 text-slate-600">Instead of canceling, you may pause your subscription once per billing year for up to <strong>90 days</strong>.</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Benefit:</strong> Your data, scan history, and configuration settings are preserved.</li>
                        <li><strong>Cost:</strong> Free. You will not be charged while the account is paused.</li>
                        <li><strong>How to Pause:</strong> Email <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a> or select "Pause Subscription" in your dashboard settings.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">4. REFUND POLICY</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.1 The 30-Day Money-Back Guarantee</h3>
                    <p className="mb-2 text-slate-600">If you are unhappy with Accessify AI for any reason, you may request a <strong>full refund</strong> within <strong>30 days</strong> of your initial subscription start date.</p>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Eligibility:</strong> Applies to the first month/year of service only.</li>
                        <li><strong>Process:</strong> Email support to request the refund.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.2 Standard Refund Rules (After 30 Days)</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Monthly Plans:</strong> No refunds for unused partial months.</li>
                        <li><strong>Annual Plans:</strong> No refunds on discounted annual fees (unless we terminate the service without cause).</li>
                        <li><strong>Exceptions:</strong> We may grant refunds in cases of:
                            <ul className="list-disc pl-5 mt-1">
                                <li>Duplicate charges due to system error.</li>
                                <li>Service downtime exceeding 48 continuous hours.</li>
                            </ul>
                        </li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.3 VAT & Tax Refunds (EU)</h3>
                    <p className="mb-4 text-slate-600">If a refund is issued, we will also refund the associated VAT/GST tax amount collected at the time of purchase.</p>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">4.4 Processing Timeline</h3>
                    <p className="mb-4 text-slate-600">Refunds are processed via <strong>PayPal</strong> within <strong>5–7 business days</strong>. You will receive an email confirmation once processed.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">5. ACCOUNT SUSPENSION & NON-PAYMENT</h2>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Late Payments:</strong> If a scheduled payment fails, we will attempt to retry the charge 3 times over 7 days.</li>
                        <li><strong>Suspension:</strong> If payment is not received after retries, your account will be automatically suspended. You will lose access to run new scans.</li>
                        <li><strong>Reactivation:</strong> You may reactivate your account at any time by updating your payment method and clearing outstanding dues.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">6. DATA RETENTION & EXPORT (GDPR)</h2>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">6.1 After Cancellation</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Access:</strong> You will retain read-only access to your historical reports for <strong>30 days</strong> after your subscription ends.</li>
                        <li><strong>Export:</strong> We strongly recommend exporting your data (CSV/JSON/PDF) before your subscription expires.</li>
                    </ul>

                    <h3 className="text-lg font-medium mb-2 text-slate-800">6.2 Deletion</h3>
                    <ul className="list-disc pl-5 mb-4 text-slate-600 space-y-1">
                        <li><strong>Standard Deletion:</strong> All customer data is permanently deleted <strong>30 days</strong> after account closure.</li>
                        <li><strong>Immediate Deletion (Right to Erasure):</strong> You may request immediate deletion of all your data by emailing support. We will comply within 72 hours, subject to legal billing retention requirements.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">7. DISPUTES</h2>
                    <p className="mb-4 text-slate-600">If you believe a charge is incorrect, please contact <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline font-medium">support@accessify-ai.com</a> before filing a dispute with PayPal or your bank. We resolve 99% of billing errors within <strong>24 hours</strong>.</p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4 text-slate-800">8. CONTACT US</h2>
                    <p className="mb-2 text-slate-600">For all billing, cancellation, and refund inquiries:</p>
                    <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-slate-600"><strong>Email:</strong> <a href="mailto:support@accessify-ai.com" className="text-blue-600 hover:underline">support@accessify-ai.com</a></p>
                        <p className="text-slate-600"><strong>Hours:</strong> Mon–Fri, 9:00 AM – 6:00 PM IST</p>
                    </div>
                </section>

                <div className="mt-8">
                    <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}
