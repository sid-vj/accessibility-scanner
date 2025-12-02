
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const { name, company, industry, website, linkedin, github, twitter, instagram } = body;

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                name,
                company,
                industry,
                website,
                linkedin,
                github,
                twitter,
                instagram,
            },
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("[PROFILE_UPDATE]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
