
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, message, company, phone, jobTitle, inquiryType } = body;

        // Basic validation
        if (!name || !email || !message) {
            return new NextResponse("Missing required fields", { status: 400 });
        }

        const contact = await prisma.contactForm.create({
            data: {
                name,
                email,
                message,
                company,
                phone,
                jobTitle,
                inquiryType,
            },
        });

        console.log("[CONTACT_SUBMISSION]", {
            id: contact.id,
            name,
            email,
            company,
            type: inquiryType,
            timestamp: new Date().toISOString(),
        });

        return NextResponse.json({ success: true, id: contact.id });
    } catch (error) {
        console.error("[CONTACT_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

