async function checkSupabase() {
    try {
        const res = await fetch('https://oxsovoestvkuomshtdnd.supabase.co/rest/v1/', {
            headers: {
                'apikey': process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '' // Just checking connectivity
            }
        })
        console.log('Supabase API Status:', res.status)
    } catch (e) {
        console.error('Supabase API unreachable:', e)
    }
}
checkSupabase()
