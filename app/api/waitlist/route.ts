
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, company } = body;

        if (!email || !name) {
            return new NextResponse('Name and email are required', { status: 400 });
        }

        // Check for duplicates
        const existing = await prisma.waitlist.findUnique({
            where: { email },
        });

        if (existing) {
            return new NextResponse('Email already on waitlist', { status: 409 });
        }

        // Create entry
        await prisma.waitlist.create({
            data: {
                name,
                email,
                company,
            },
        });

        return new NextResponse('Added to waitlist', { status: 201 });
    } catch (error) {
        console.error('[WAITLIST_ERROR]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
