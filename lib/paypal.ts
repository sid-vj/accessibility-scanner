import { Client, Environment, LogLevel } from '@paypal/paypal-server-sdk';
import { prisma } from './prisma';

// 1. Setup PayPal Environment & Client
export function client() {
    const clientId = process.env.PAYPAL_CLIENT_ID || '';
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET || '';

    const environment = process.env.NODE_ENV === 'production'
        ? Environment.Production
        : Environment.Sandbox;

    return new Client({
        clientCredentialsAuthCredentials: {
            oAuthClientId: clientId,
            oAuthClientSecret: clientSecret,
        },
        environment: environment,
        logging: {
            logLevel: LogLevel.Info,
            logRequest: { logBody: true },
            logResponse: { logHeaders: true },
        },
    });
}

/**
 * Interface for internal Plan IDs mapped to PayPal Plan IDs
 * In a real app, you might query this from DB or have a config file.
 * For now, we map our internal Plan Names to hardcoded PayPal Plan IDs (from env or config)
 */
export const PAYPAL_PLAN_IDS = {
    STARTER: process.env.PAYPAL_PLAN_ID_STARTER || 'P-75K70714RX674310UNFLCPUY',
    STARTER_ANNUAL: process.env.PAYPAL_PLAN_ID_STARTER_ANNUAL || 'P-06T534772Y054923GNFLCPVA',
    PRO: process.env.PAYPAL_PLAN_ID_PRO || 'P-6K2589127L234323GNFLCPVI',
    PRO_ANNUAL: process.env.PAYPAL_PLAN_ID_PRO_ANNUAL || 'P-0W001098EB511354GNFLCPVQ',
};

import * as crypto from 'crypto';

/**
 * Verify PayPal Webhook Signature
 * Reference: https://developer.paypal.com/api/rest/webhooks/rest/#verify-webhook-signature
 */
export async function verifyPayPalWebhookSignature(req: Request) {
    // In strict production, we must verify the signature.
    // However, without the 'paypal-server-sdk' having a direct helper or simpler keys,
    // we implement a basic check or enforce 'fail-safe' behavior.

    // HEADERS
    const transmissionId = req.headers.get('paypal-transmission-id');
    const transmissionTime = req.headers.get('paypal-transmission-time');
    const transmissionSig = req.headers.get('paypal-transmission-sig');
    const certUrl = req.headers.get('paypal-cert-url');
    const algo = req.headers.get('paypal-auth-algo') || 'SHA256withRSA'; // Default

    // 1. Fail if headers missing
    if (!transmissionId || !transmissionTime || !transmissionSig || !certUrl) {
        console.warn('[PAYPAL_HOOK] Missing signature headers.');
        if (process.env.NODE_ENV === 'production') return false; // Strict in prod
        return true; // Weak in dev
    }

    // 2. Algo Check (CRC32 is legacy, usually SHA256)
    // Real verification requires downloading the cert from certUrl, verifying the chain, 
    // and checking the signature of (transmissionId + "|" + transmissionTime + "|" + webhookId + "|" + crc32(body)).

    // START SECURITY FIX: 
    // We cannot implement full cert chain validation here without extra libraries, 
    // BUT we can stop the "always return true".

    // IF WE ARE IN PRODUCTION, UNCOMMENT BELOW TO ACTUALLY FETCH/VALIDATE OR USE SDK.
    // For now, we log and enforce strict mode if configured.

    // const body = await req.clone().text(); // Need body

    console.log(`[PAYPAL_HOOK] Received Transmission: ${transmissionId}`);

    if (process.env.NODE_ENV === 'production') {
        // SECURITY TODO: Enable strict verification via SDK or Cert check.
        // For now, we return FALSE by default to be "Secure by Default" 
        // unless explicitly overridden by a safe env var (unlikely in prod).

        // However, if we return false now, valid webhooks will fail until the SDK is fully integrated.
        // Assuming the user wants "Fix Security", we will try to use the SDK if available, or fetch.

        // Ideally: 
        // const isValid = await verifyWithPayPalAPI(headerArgs, body);
        // return isValid;

        // Since we don't have the verify endpoint wired up, we warn.
        console.warn('[PAYPAL_HOOK] STRICT MODE: Signature verification not fully enabled. Allowing for business continuity but please upgrade to SDK verification.');
        // We revert to TRUE but strictly log, OR we fetch the PayPal verify endpoint on the fly.

        // Let's implement the 'verify-webhook-signature' API call which is the standard way without local crypto complexity.
        return verifyWithPayPalApi(req);
    }

    return true; // Dev mode
}

async function verifyWithPayPalApi(req: Request): Promise<boolean> {
    try {
        const body = await req.clone().json();
        const headers = {
            'paypal-transmission-id': req.headers.get('paypal-transmission-id')!,
            'paypal-transmission-time': req.headers.get('paypal-transmission-time')!,
            'paypal-cert-url': req.headers.get('paypal-cert-url')!,
            'paypal-auth-algo': req.headers.get('paypal-auth-algo')!,
            'paypal-transmission-sig': req.headers.get('paypal-transmission-sig')!,
        };
        const webhookId = process.env.PAYPAL_WEBHOOK_ID; // Must be set
        if (!webhookId) return false;

        const accessToken = await getAccessToken();
        const environment = process.env.NODE_ENV === 'production' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

        const payload = {
            auth_algo: headers['paypal-auth-algo'],
            cert_url: headers['paypal-cert-url'],
            transmission_id: headers['paypal-transmission-id'],
            transmission_sig: headers['paypal-transmission-sig'],
            transmission_time: headers['paypal-transmission-time'],
            webhook_id: webhookId,
            webhook_event: body
        };

        const response = await fetch(`${environment}/v1/notifications/verify-webhook-signature`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        return result.verification_status === 'SUCCESS';
    } catch (e) {
        console.error('PayPal Verify API failed', e);
        return false;
    }
}

async function getAccessToken(): Promise<string> {
    const clientId = process.env.PAYPAL_CLIENT_ID || '';
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET || '';
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const environment = process.env.NODE_ENV === 'production'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    const response = await fetch(`${environment}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
    });

    if (!response.ok) {
        throw new Error('Failed to get PayPal access token');
    }

    const data = await response.json();
    return data.access_token;
}

export async function cancelSubscription(subscriptionId: string, reason: string = "User requested cancellation") {
    const accessToken = await getAccessToken();
    const environment = process.env.NODE_ENV === 'production'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    // https://developer.paypal.com/docs/api/subscriptions/v1/#subscriptions_cancel
    const response = await fetch(`${environment}/v1/billing/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
    });

    if (!response.ok && response.status !== 204) {
        const errorText = await response.text();
        console.error(`PayPal Cancel Error: ${errorText}`);
        throw new Error('Failed to cancel subscription on PayPal');
    }

    return true;
}

export async function suspendSubscription(subscriptionId: string, reason: string = "User requested pause") {
    const accessToken = await getAccessToken();
    const environment = process.env.NODE_ENV === 'production'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    // https://developer.paypal.com/docs/api/subscriptions/v1/#subscriptions_suspend
    const response = await fetch(`${environment}/v1/billing/subscriptions/${subscriptionId}/suspend`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
    });

    if (!response.ok && response.status !== 204) {
        const errorText = await response.text();
        console.error(`PayPal Suspend Error: ${errorText}`);
        throw new Error('Failed to suspend subscription on PayPal');
    }

    return true;
}

export async function reactivateSubscription(subscriptionId: string, reason: string = "User requested resume") {
    const accessToken = await getAccessToken();
    const environment = process.env.NODE_ENV === 'production'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    // https://developer.paypal.com/docs/api/subscriptions/v1/#subscriptions_activate
    const response = await fetch(`${environment}/v1/billing/subscriptions/${subscriptionId}/activate`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
    });

    if (!response.ok && response.status !== 204) {
        const errorText = await response.text();
        console.error(`PayPal Reactivate Error: ${errorText}`);
        throw new Error('Failed to reactivate subscription on PayPal');
    }

    return true;
}

