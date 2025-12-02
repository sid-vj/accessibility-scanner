
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, message, scanId, project } = body;

        if (!name || !email || !message) {
            return new NextResponse("Missing required fields", { status: 400 });
        }

        console.log("[CONTACT_FORM_SUBMISSION]", {
            name,
            email,
            message,
            scanId,
            project,
            timestamp: new Date().toISOString(),
        });

        // TODO: Integrate with Resend or SendGrid
        // if (process.env.RESEND_API_KEY) { ... }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("[CONTACT_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
