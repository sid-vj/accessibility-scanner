import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPayPalWebhookSignature } from '@/lib/paypal';

export async function POST(req: Request) {
    try {
        // 1. Verify Signature
        const isValid = await verifyPayPalWebhookSignature(req);
        if (!isValid) {
            return NextResponse.json({ error: 'Invalid Signature' }, { status: 401 });
        }

        // 2. Parse Event
        const event = await req.json();
        const eventType = event.event_type;
        const resource = event.resource;

        console.log(`[PAYPAL_WEBHOOK] Received ${eventType}`, resource.id);

        // 3. Store Event (Idempotency)
        const existingEvent = await prisma.webhookEvent.findUnique({
            where: { paypalEventId: event.id }
        });

        if (existingEvent) {
            return NextResponse.json({ message: 'Event already processed' });
        }

        await prisma.webhookEvent.create({
            data: {
                paypalEventId: event.id,
                eventType: eventType,
                payload: event as any, // Cast to any for Json type
            }
        });

        // 4. Handle Specific Events
        switch (eventType) {
            case 'BILLING.SUBSCRIPTION.ACTIVATED':
                await handleSubscriptionActivated(resource);
                break;
            case 'BILLING.SUBSCRIPTION.CANCELLED':
                await handleSubscriptionCancelled(resource);
                break;
            case 'BILLING.SUBSCRIPTION.SUSPENDED':
                await handleSubscriptionSuspended(resource);
                break;
            case 'PAYMENT.SALE.COMPLETED':
                await handlePaymentCompleted(resource);
                break;
            default:
                console.log(`[PAYPAL_WEBHOOK] Unhandled event type: ${eventType}`);
        }

        // 5. Mark Event processed
        await prisma.webhookEvent.update({
            where: { paypalEventId: event.id },
            data: { processed: true }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('[PAYPAL_WEBHOOK_ERROR]', error);
        return NextResponse.json({ error: 'Internal Handling Error' }, { status: 500 });
    }
}

async function handleSubscriptionActivated(resource: any) {
    const customId = resource.custom_id; // We should pass userId here when creating subscription
    const subscriptionId = resource.id;
    const planId = resource.plan_id;

    // Find user by custom_id (which should be userId) or other logic
    // For this implementation, we rely on the frontend passing 'custom_id' as userId
    if (customId) {
        // Map PayPal Plan ID to Internal Plan
        // In a real app, query DB. Here, simplified logic:
        // We assume we can find the plan based on the ID or just default to stored plan
        // But we need to know WHICH plan they bought.
        // Let's assume we map it or update the user based on the planId.

        let internalPlan = 'Pro'; // Default fallback
        // Check standard mapped IDs if possible, or just upgrade to Pro
        // Ideally we check resource.plan_id against our env vars
        if (planId === process.env.PAYPAL_PLAN_ID_STARTER) internalPlan = 'Starter';
        if (planId === process.env.PAYPAL_PLAN_ID_PRO) internalPlan = 'Pro';

        await prisma.subscription.upsert({
            where: { paypalSubId: subscriptionId },
            update: { status: 'ACTIVE', planId: internalPlan },
            create: {
                userId: customId,
                paypalSubId: subscriptionId,
                status: 'ACTIVE',
                planId: internalPlan,
                currentPeriodEnd: new Date(resource.billing_info.next_billing_time || Date.now() + 30 * 24 * 60 * 60 * 1000)
            }
        });

        // Update User Plan
        await prisma.user.update({
            where: { id: customId },
            data: { plan: internalPlan }
        });
    }
}

async function handleSubscriptionCancelled(resource: any) {
    const subscriptionId = resource.id;
    await prisma.subscription.update({
        where: { paypalSubId: subscriptionId },
        data: { status: 'CANCELLED' }
    });

    // Revert user to Free
    // We need to find the user associated with this subscription
    const sub = await prisma.subscription.findUnique({
        where: { paypalSubId: subscriptionId },
        select: { userId: true }
    });

    if (sub) {
        await prisma.user.update({
            where: { id: sub.userId },
            data: { plan: 'Free' }
        });
    }
}

async function handleSubscriptionSuspended(resource: any) {
    const subscriptionId = resource.id;
    await prisma.subscription.update({
        where: { paypalSubId: subscriptionId },
        data: { status: 'SUSPENDED' }
    });
    // logic to downgrade user?
    const sub = await prisma.subscription.findUnique({
        where: { paypalSubId: subscriptionId },
        select: { userId: true }
    });

    if (sub) {
        await prisma.user.update({
            where: { id: sub.userId },
            data: { plan: 'Free' } // Or 'Suspended'
        });
    }
}

async function handlePaymentCompleted(resource: any) {
    // optional: record transaction
    // resource.custom matches userId?
    // Often resource.billing_agreement_id links to subscription
    const subscriptionId = resource.billing_agreement_id;

    if (subscriptionId) {
        const sub = await prisma.subscription.findUnique({
            where: { paypalSubId: subscriptionId },
            include: { user: true }
        });

        if (sub) {
            await prisma.payment.create({
                data: {
                    userId: sub.userId,
                    paypalOrderId: resource.id,
                    amount: parseFloat(resource.amount.total),
                    currency: resource.amount.currency,
                    status: 'COMPLETED'
                }
            });
        }
    }
}
