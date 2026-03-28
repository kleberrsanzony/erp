import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const products = await prisma.product.findMany({
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(products);
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { sku, name, description, price, cost } = body;

        if (!name || price === undefined) {
            return NextResponse.json({ error: "Nome e Preço são obrigatórios" }, { status: 400 });
        }

        const product = await prisma.product.create({
            data: {
                sku: sku || null,
                name,
                description,
                price: parseFloat(price),
                cost: (cost !== "" && cost !== null && cost !== undefined) ? parseFloat(cost) : null
            }
        });

        return NextResponse.json(product, { status: 201 });
    } catch (error) {
        console.error("Error creating product:", error);
        return NextResponse.json({ error: "Internal server error. SKU might already exist." }, { status: 500 });
    }
}
