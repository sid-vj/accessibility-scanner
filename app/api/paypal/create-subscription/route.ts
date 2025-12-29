import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PAYPAL_PLAN_IDS } from '@/lib/paypal';

export async function POST(req: Request) {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { planName } = await req.json();

    let planId = '';
    if (planName === 'Starter') planId = PAYPAL_PLAN_IDS.STARTER;
    else if (planName === 'Pro') planId = PAYPAL_PLAN_IDS.PRO;

    if (!planId) {
        return NextResponse.json({ error: 'Invalid Plan' }, { status: 400 });
    }

    return NextResponse.json({ planId });
}
