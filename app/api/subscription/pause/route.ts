import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { suspendSubscription } from "@/lib/paypal";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const { durationDays = 30 } = body; // Default 30 days, max 90

        // Validate duration
        const duration = Math.min(Math.max(1, durationDays), 90);

        const subscription = await prisma.subscription.findUnique({
            where: { userId },
        });

        if (!subscription) {
            return NextResponse.json({ error: "No subscription found" }, { status: 404 });
        }

        if (subscription.status !== "ACTIVE") {
            return NextResponse.json({ error: "Subscription is not active" }, { status: 400 });
        }

        // Check pause limit: once per billing year
        const currentYear = new Date().getFullYear();
        if (subscription.lastPausedYear === currentYear) {
            return NextResponse.json({
                error: "You have already used your pause for this billing year. You may pause once per year."
            }, { status: 400 });
        }

        // Suspend on PayPal
        try {
            await suspendSubscription(subscription.paypalSubId);
        } catch (error) {
            console.error("Failed to suspend PayPal subscription:", error);
            return NextResponse.json({ error: "Failed to pause with payment provider" }, { status: 500 });
        }

        // Calculate resume date
        const pausedAt = new Date();
        const pauseResumeDate = new Date(pausedAt);
        pauseResumeDate.setDate(pauseResumeDate.getDate() + duration);

        // Update DB
        await prisma.subscription.update({
            where: { id: subscription.id },
            data: {
                status: "SUSPENDED",
                pausedAt,
                pauseResumeDate,
                lastPausedYear: currentYear,
            }
        });

        return NextResponse.json({
            success: true,
            pausedAt: pausedAt.toISOString(),
            resumeDate: pauseResumeDate.toISOString(),
            message: `Subscription paused until ${pauseResumeDate.toLocaleDateString()}. Your data and settings are preserved.`
        });

    } catch (error) {
        console.error("Subscription pause error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
