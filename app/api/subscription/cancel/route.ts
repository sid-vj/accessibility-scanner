import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { cancelSubscription } from "@/lib/paypal";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const subscription = await prisma.subscription.findUnique({
            where: { userId },
        });

        if (!subscription) {
            return new NextResponse("No subscription found", { status: 404 });
        }

        if (subscription.status !== "ACTIVE") {
            return new NextResponse("Subscription is not active", { status: 400 });
        }

        // Cancel on PayPal
        try {
            await cancelSubscription(subscription.paypalSubId);
        } catch (error) {
            console.error("Failed to cancel PayPal subscription:", error);
            // Even if PayPal fails, we might want to check why. 
            // For now, return error so user knows.
            return new NextResponse("Failed to cancel with payment provider", { status: 500 });
        }

        // Update DB
        const updatedSubscription = await prisma.subscription.update({
            where: { id: subscription.id },
            data: {
                status: "CANCELLED"
            }
        });

        // Also update User level plan to Free immediately (or separate logic for period end)
        // Per "Cancel Anytime", simplest is to revert to Free. 
        // If we want to keep access until period end, we just mark subscription as CANCELLED 
        // and have middleware check dates. But current app relies on `user.plan`.
        // We will set user plan to Free to stop access immediately for now, or keep it?
        // Let's keep it 'Free' to be safe and clear state.
        await prisma.user.update({
            where: { id: userId },
            data: { plan: "Free" }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("Subscription cancellation error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
