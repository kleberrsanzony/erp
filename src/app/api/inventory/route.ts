import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const stockLevels = await prisma.stockLevel.findMany({
            include: {
                product: true,
                warehouse: true
            }
        });

        return NextResponse.json(stockLevels);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { productId, warehouseId, quantity, type, reference } = body;

        if (!productId || !warehouseId || quantity === undefined || !type) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const movement = await prisma.$transaction(async (tx: any) => {
            // 1. Create Stock Movement Record
            const stockMovement = await tx.stockMovement.create({
                data: {
                    productId,
                    warehouseId,
                    quantity: parseInt(quantity),
                    type,
                    reference
                }
            });

            // 2. Update Stock Level
            const existingLevel = await tx.stockLevel.findUnique({
                where: {
                    productId_warehouseId: {
                        productId,
                        warehouseId
                    }
                }
            });

            const quantityChange = type === "OUT" ? -parseInt(quantity) : parseInt(quantity);

            if (existingLevel) {
                await tx.stockLevel.update({
                    where: { id: existingLevel.id },
                    data: { quantity: existingLevel.quantity + quantityChange }
                });
            } else {
                await tx.stockLevel.create({
                    data: {
                        productId,
                        warehouseId,
                        quantity: quantityChange
                    }
                });
            }

            return stockMovement;
        });

        return NextResponse.json(movement, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
