import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const orders = await prisma.salesOrder.findMany({
            include: {
                customer: true,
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
        const { customerId, items } = body;

        if (!customerId || !items || !items.length) {
            return NextResponse.json({ error: "Customer and at least one item are required" }, { status: 400 });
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

        const order = await prisma.$transaction(async (tx) => {
            // 1. Find the default warehouse by name precisely
            let warehouse = await tx.warehouse.findFirst({
                where: { name: "Armazém Principal" }
            });

            if (!warehouse) {
                warehouse = await tx.warehouse.create({
                    data: { name: "Armazém Principal", location: "Sede" }
                });
            }

            // 2. Create the Sales Order
            const newOrder = await tx.salesOrder.create({
                data: {
                    customerId,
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

            // 3. Update Inventory for each item
            for (const item of items) {
                // Update or create stock level (decrementing quantity)
                await tx.stockLevel.upsert({
                    where: {
                        productId_warehouseId: {
                            productId: item.productId,
                            warehouseId: warehouse.id
                        }
                    },
                    update: {
                        quantity: { decrement: item.quantity }
                    },
                    create: {
                        productId: item.productId,
                        warehouseId: warehouse.id,
                        quantity: -item.quantity
                    }
                });

                // Create stock movement record
                await tx.stockMovement.create({
                    data: {
                        productId: item.productId,
                        warehouseId: warehouse.id,
                        quantity: item.quantity,
                        type: "OUT",
                        reference: `Pedido #${newOrder.id.slice(0, 8)}`
                    }
                });
            }

            return newOrder;
        });

        return NextResponse.json(order, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
