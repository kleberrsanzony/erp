import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const suppliers = await prisma.supplier.findMany({
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(suppliers);
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { name, contactEmail, contactPhone, address } = body;

        if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

        const supplier = await prisma.supplier.create({
            data: { name, contactEmail, contactPhone, address }
        });

        return NextResponse.json(supplier, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
