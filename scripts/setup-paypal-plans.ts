import 'dotenv/config';
import process from 'process';

async function main() {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        console.error('Error: PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET must be set in .env');
        process.exit(1);
    }

    const baseUrl = process.env.NODE_ENV === 'production'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    // 1. Get Access Token
    console.log('Authenticating with PayPal...');
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenRes = await fetch(`${baseUrl}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'grant_type=client_credentials'
    });

    if (!tokenRes.ok) {
        const err = await tokenRes.text();
        console.error('Failed to authenticate:', err);
        process.exit(1);
    }

    const { access_token } = await tokenRes.json();
    console.log('Authentication successful.');

    // 2. Create Product
    console.log('Creating Product "Accessify AI"...');
    const productRes = await fetch(`${baseUrl}/v1/catalogs/products`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${access_token}`,
            'Content-Type': 'application/json',
            'PayPal-Request-Id': `PROD-${Date.now()}`
        },
        body: JSON.stringify({
            name: 'Accessify AI',
            description: 'Automated Accessibility Remediation Service',
            type: 'SERVICE',
            category: 'SOFTWARE',
        })
    });

    const productData = await productRes.json();
    const productId = productData.id;
    console.log(`Product Created: ${productId}`);

    // 3. Create Plans
    const plans = [
        {
            name: 'Starter',
            description: '10 Repository Scans / mo',
            price: '29',
            interval_unit: 'MONTH',
            interval_count: 1
        },
        {
            name: 'Starter Annual',
            description: '10 Repository Scans / mo (Billed Annually)',
            price: '300',
            interval_unit: 'YEAR',
            interval_count: 1
        },
        {
            name: 'Pro',
            description: '30 Repository Scans / mo + PDF Export',
            price: '79',
            interval_unit: 'MONTH',
            interval_count: 1
        },
        {
            name: 'Pro Annual',
            description: '30 Repository Scans / mo + PDF Export (Billed Annually)',
            price: '800',
            interval_unit: 'YEAR',
            interval_count: 1
        }
    ];

    console.log('\nCreating Plans...');
    for (const plan of plans) {
        const planRes = await fetch(`${baseUrl}/v1/billing/plans`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${access_token}`,
                'Content-Type': 'application/json',
                'PayPal-Request-Id': `PLAN-${plan.name}-${Date.now()}`
            },
            body: JSON.stringify({
                product_id: productId,
                name: `Accessify AI ${plan.name}`,
                description: plan.description,
                status: 'ACTIVE',
                billing_cycles: [
                    {
                        frequency: {
                            interval_unit: plan.interval_unit,
                            interval_count: plan.interval_count
                        },
                        tenure_type: 'REGULAR',
                        sequence: 1,
                        total_cycles: 0, // Infinite
                        pricing_scheme: {
                            fixed_price: {
                                value: plan.price,
                                currency_code: 'USD'
                            }
                        }
                    }
                ],
                payment_preferences: {
                    auto_bill_outstanding: true,
                    setup_fee: {
                        value: '0',
                        currency_code: 'USD'
                    },
                    setup_fee_failure_action: 'CONTINUE',
                    payment_failure_threshold: 3
                },
                taxes: {
                    percentage: '0',
                    inclusive: false
                }
            })
        });

        const planData = await planRes.json();
        console.log(`${plan.name} Plan ID: ${planData.id}`);

        // Output for easy copying
        console.log(`PAYPAL_PLAN_ID_${plan.name.toUpperCase()}=${planData.id}`);
    }
}

main().catch(console.error);
