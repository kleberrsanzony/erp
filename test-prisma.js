process.env.DATABASE_URL = "file:dev.db";
const { PrismaClient } = require("@prisma/client");
const { PrismaLibSql } = require("@prisma/adapter-libsql");
const { createClient } = require("@libsql/client");
const path = require("path");

async function main() {
    const dbPath = path.resolve(__dirname, "dev.db");
    const client = createClient({ url: `file:${dbPath}` });
    const adapter = new PrismaLibSql(client);
    const prisma = new PrismaClient({ adapter });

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
