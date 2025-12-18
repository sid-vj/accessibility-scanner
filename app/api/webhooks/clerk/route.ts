import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
        throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local');
    }

    // Get the headers
    const headerPayload = await headers();
    const svix_id = headerPayload.get('svix-id');
    const svix_timestamp = headerPayload.get('svix-timestamp');
    const svix_signature = headerPayload.get('svix-signature');

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response('Error occured -- no svix headers', {
            status: 400,
        });
    }

    // Get the body
    const payload = await req.json();
    const body = JSON.stringify(payload);

    // Create a new Svix instance with your secret.
    const wh = new Webhook(WEBHOOK_SECRET);

    let evt: WebhookEvent;

    // Verify the payload with the headers
    try {
        evt = wh.verify(body, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as WebhookEvent;
    } catch (err) {
        console.error('Error verifying webhook:', err);
        return new Response('Error occured', {
            status: 400,
        });
    }

    const { id } = evt.data;
    const eventType = evt.type;

    console.log(`Webhook with and ID of ${id} and type of ${eventType}`);
    console.log('Webhook body:', body);

    if (eventType === 'user.updated') {
        const userId = evt.data.id;
        const publicMetadata = evt.data.public_metadata as { plan?: string };

        // Sync Plan from Metadata if it exists
        if (userId && publicMetadata.plan) {
            try {
                await prisma.user.update({
                    where: { id: userId },
                    data: { plan: publicMetadata.plan },
                });
                console.log(`[WEBHOOK] Updated user ${userId} plan to ${publicMetadata.plan}`);
            } catch (error) {
                console.error('[WEBHOOK_ERROR] Failed to update user plan', error);
                return new Response('Database update failed', { status: 500 });
            }
        }
    }

    // NOTE: If using Clerk Billing (beta), you might also listen to other events like 
    // organization.subscription.created, etc. But for user plans, usually relying on 
    // metadata or 'user.updated' is the common sync pattern if Clerk handles the assignment.

    return new NextResponse('Webhook received', { status: 200 });
}
