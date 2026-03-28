import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const orders = await prisma.purchaseOrder.findMany({
            include: {
                supplier: true,
                items: {
                    include: { product: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(orders);
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { supplierId, items } = body;

        if (!supplierId || !items || !items.length) {
            return NextResponse.json({ error: "Supplier and at least one item are required" }, { status: 400 });
        }

        let totalAmount = 0;
        const orderItemsData = items.map((item: { productId: string, quantity: number, unitPrice: number, total: number }) => {
            const lineTotal = item.quantity * item.unitPrice;
            totalAmount += lineTotal;
            return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                total: lineTotal
            };
        });

        const order = await prisma.purchaseOrder.create({
            data: {
                supplierId,
                totalAmount,
                status: "CONFIRMED",
                items: {
                    create: orderItemsData
                }
            },
            include: {
                items: true
            }
        });

        return NextResponse.json(order, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
