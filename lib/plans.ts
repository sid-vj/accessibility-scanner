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
        maxScans: 5,
        maxFixes: 50,
        features: ['5 Repository Scans / mo', '50 AI Fix Generations / mo', 'Max 20 pages per scan', 'Standard Web Report', 'Email Support']
    },
    Pro: {
        name: 'Pro',
        price: '$79',
        maxScans: 20,
        maxFixes: 500,
        features: ['20 Repository Scans / mo', '500 AI Fix Generations / mo', 'Max 100 pages per scan', 'PDF Report Export (Resellable)', 'Priority Scan Queue', 'Priority Support']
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

export function getPlanLimits(planName: string) {
    const plan = PLANS[planName as PlanType] || PLANS.Free;
    return {
        maxScans: plan.maxScans,
        maxFixes: plan.maxFixes
    };
}
