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
    STARTER: process.env.PAYPAL_PLAN_ID_STARTER || 'P-STARTER-SANDBOX-ID',
    PRO: process.env.PAYPAL_PLAN_ID_PRO || 'P-PRO-SANDBOX-ID',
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
