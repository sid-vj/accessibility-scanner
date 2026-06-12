export const ADMIN_EMAILS = process.env.ADMIN_EMAILS
    ? process.env.ADMIN_EMAILS.split(',').map(email => email.trim().toLowerCase())
    : [];

export const PLANS = {
    Free: {
        name: 'Free',
        price: 'Free',
        maxScans: 2,
        maxFixes: 10,
        features: ['2 Scans/mo', '10 AI Fixes/mo', 'Standard Report']
    },
    Starter: {
        name: 'Starter',
        price: '$29',
        maxScans: 10,
        maxFixes: 50,
        features: ['10 Repository Scans / mo', '50 AI Fix Generations / mo', 'Max 20 pages per scan', 'Standard Web Report', 'Email Support']
    },
    Pro: {
        name: 'Pro',
        price: '$79',
        maxScans: 30,
        maxFixes: 500,
        features: ['30 Repository Scans / mo', '500 AI Fix Generations / mo', 'Max 100 pages per scan', 'PDF Report Export (Resellable)', 'Priority Scan Queue', 'Priority Support']
    },
    Enterprise: {
        name: 'Enterprise',
        price: 'Custom',
        maxScans: 10000,
        maxFixes: 10000,
        features: ['Unlimited Scans', 'Unlimited AI Fixes', 'Custom Scan Depth', 'SSO & SAML', 'Dedicated Account Manager', 'SLA & Audit Logs']
    }
} as const;

export type PlanType = keyof typeof PLANS;

// Check if an email is an admin email (unlimited access)
export function isAdminEmail(email?: string | null): boolean {
    if (!email) return false;
    return ADMIN_EMAILS.includes(email.toLowerCase());
}


interface CustomLimit {
    maxScans: number;
    maxFixes: number;
}

const CUSTOM_LIMITS: Record<string, CustomLimit> = {
    // Example:
    // 'user@example.com': {
    //     maxScans: 50,
    //     maxFixes: 1000
    // }
};

export function getPlanLimits(planName: string, userEmail?: string | null) {
    // Admin users get unlimited limits
    if (isAdminEmail(userEmail)) {
        return {
            maxScans: Infinity,
            maxFixes: Infinity
        };
    }

    // Check for custom limits
    if (userEmail && CUSTOM_LIMITS[userEmail.toLowerCase()]) {
        return CUSTOM_LIMITS[userEmail.toLowerCase()];
    }

    const plan = PLANS[planName as PlanType] || PLANS.Free;
    return {
        maxScans: plan.maxScans,
        maxFixes: plan.maxFixes
    };
}

