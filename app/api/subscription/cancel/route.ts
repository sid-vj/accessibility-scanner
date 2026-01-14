import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { cancelSubscription } from "@/lib/paypal";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const subscription = await prisma.subscription.findUnique({
            where: { userId },
        });

        if (!subscription) {
            return NextResponse.json({ error: "No subscription found" }, { status: 404 });
        }

        if (subscription.status !== "ACTIVE" && subscription.status !== "SUSPENDED") {
            return NextResponse.json({ error: "Subscription is not active or paused" }, { status: 400 });
        }

        // Check if eligible for 30-Day Money-Back Guarantee (first 30 days of service)
        const daysSinceStart = Math.floor(
            (Date.now() - new Date(subscription.startDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        const isEligibleForRefund = daysSinceStart <= 30;

        // Cancel on PayPal
        try {
            await cancelSubscription(subscription.paypalSubId);
        } catch (error) {
            console.error("Failed to cancel PayPal subscription:", error);
            return NextResponse.json({ error: "Failed to cancel with payment provider" }, { status: 500 });
        }

        // Update DB - Mark as CANCELLED
        await prisma.subscription.update({
            where: { id: subscription.id },
            data: {
                status: "CANCELLED"
            }
        });

        // Policy Logic:
        // - Monthly plans: Access continues until currentPeriodEnd, no refund
        // - Annual plans: 30-day notice required (but we cancel immediately on user request for EU compliance)
        // - 30-Day Money-Back Guarantee: If within first 30 days, refund may be requested

        // Keep user plan until period end (don't immediately downgrade to Free)
        // This allows access until the billing period ends
        // A cron job or webhook should handle the actual downgrade when period ends

        const periodEnd = subscription.currentPeriodEnd;
        const isAnnual = subscription.isAnnual;

        // Construct policy-compliant response
        let message = "";
        if (subscription.isAnnual) {
            message = `Your annual subscription has been cancelled. Per our policy, your access continues until ${periodEnd.toLocaleDateString()}. `;
            if (isEligibleForRefund) {
                message += "You are eligible for our 30-Day Money-Back Guarantee. Email support@accessify-ai.com to request a refund.";
            } else {
                message += "No refund is available for discounted annual fees after 30 days.";
            }
        } else {
            message = `Your monthly subscription has been cancelled. Access continues until ${periodEnd.toLocaleDateString()}. No refund for partial months as per our policy.`;
            if (isEligibleForRefund) {
                message = `Your subscription has been cancelled. You are eligible for our 30-Day Money-Back Guarantee. Email support@accessify-ai.com to request a refund.`;
            }
        }

        return NextResponse.json({
            success: true,
            periodEnd: periodEnd.toISOString(),
            isAnnual,
            isEligibleForRefund,
            message
        });

    } catch (error) {
        console.error("Subscription cancellation error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
