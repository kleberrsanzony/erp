import { PrismaClient } from "@prisma/client";

async function main() {
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany();
        console.log("Products found:", products.length);
    } catch (e) {
        console.error("Error initializing Prisma:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
