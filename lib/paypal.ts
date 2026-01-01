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

/**
 * Verify Webhook Signature (Placeholder/Simplification)
 * In production, use the official SDK or 'paypal-rest-sdk' (legacy but has webhook verify) 
 * or manual verification logic as per PayPal docs. 
 * For this implementation, we will trust the ID for now but add a TODO for robust verification 
 * or check if the generic SDK supports it.
 * Note: checkout-server-sdk is deprecated for v2/subscriptions sometimes, but good for orders.
 * We might need to use fetch for some Subscription endpoints if SDK is lacking.
 */
export async function verifyPayPalWebhookSignature(req: Request) {
    // Implementing robust verification requires headers:
    // PAYPAL-TRANSMISSION-ID, PAYPAL-TRANSMISSION-TIME, PAYPAL-CERT-URL, PAYPAL-AUTH-ALGO, PAYPAL-TRANSMISSION-SIG
    // and calling /v1/notifications/verify-webhook-signature

    // For now, we will return true to proceed with logic (Development/Sandbox)
    // Warning: Don't do this in Prod without real verification logic.
    return true;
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
