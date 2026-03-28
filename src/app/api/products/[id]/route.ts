import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const resolvedParams = await params;
        const product = await prisma.product.findUnique({
            where: { id: resolvedParams.id },
        });

        if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

        return NextResponse.json(product);
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { sku, name, description, price, cost } = body;
        const resolvedParams = await params;

        const product = await prisma.product.update({
            where: { id: resolvedParams.id },
            data: {
                sku: sku || null,
                name,
                description,
                price: parseFloat(price),
                cost: (cost !== "" && cost !== null && cost !== undefined) ? parseFloat(cost) : null
            }
        });

        return NextResponse.json(product);
    } catch (error) {
        console.error("Error updating product:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const resolvedParams = await params;
        await prisma.product.delete({
            where: { id: resolvedParams.id }
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error. Product might be in use." }, { status: 500 });
    }
}
