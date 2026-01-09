'use client';

import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import { ReactNode } from 'react';

interface PayPalProviderProps {
    children: ReactNode;
}

export function PayPalProvider({ children }: PayPalProviderProps) {
    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim();

    if (!clientId) {
        console.warn('PayPal Client ID is missing in environment variables.');
    }

    const initialOptions = {
        clientId: clientId || 'test',
        currency: "USD",
        intent: "subscription",
        "data-namespace": "paypal_sdk"
    };

    return (
        <PayPalScriptProvider options={initialOptions}>
            {children}
        </PayPalScriptProvider>
    );
}
