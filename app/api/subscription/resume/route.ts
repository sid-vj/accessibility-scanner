import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { reactivateSubscription } from "@/lib/paypal";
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

        if (subscription.status !== "SUSPENDED") {
            return NextResponse.json({ error: "Subscription is not paused" }, { status: 400 });
        }

        // Reactivate on PayPal
        try {
            await reactivateSubscription(subscription.paypalSubId);
        } catch (error) {
            console.error("Failed to reactivate PayPal subscription:", error);
            return NextResponse.json({ error: "Failed to resume with payment provider" }, { status: 500 });
        }

        // Update DB
        await prisma.subscription.update({
            where: { id: subscription.id },
            data: {
                status: "ACTIVE",
                pausedAt: null,
                pauseResumeDate: null,
            }
        });

        return NextResponse.json({
            success: true,
            message: "Subscription resumed successfully. Billing will continue from your next cycle."
        });

    } catch (error) {
        console.error("Subscription resume error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
