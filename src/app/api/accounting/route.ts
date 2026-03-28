import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const accounts = await prisma.account.findMany({
            orderBy: { type: "asc" }
        });

        const journalEntries = await prisma.journalEntry.findMany({
            include: {
                lines: { include: { account: true } }
            },
            orderBy: { date: "desc" },
            take: 50
        });

        return NextResponse.json({ accounts, journalEntries });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { description, lines } = body;

        if (!description || !lines || lines.length < 2) {
            return NextResponse.json({ error: "Valid description and at least two lines required" }, { status: 400 });
        }

        // Verify double-entry accounting (debits = credits)
        const totalDebits = lines.reduce((sum: number, line: any) => sum + (Number(line.debit) || 0), 0);
        const totalCredits = lines.reduce((sum: number, line: any) => sum + (Number(line.credit) || 0), 0);

        if (Math.abs(totalDebits - totalCredits) > 0.01) {
            return NextResponse.json({ error: "Debits must equal credits" }, { status: 400 });
        }

        const entry = await prisma.$transaction(async (tx: any) => {
            const journalEntry = await tx.journalEntry.create({
                data: {
                    description,
                    lines: {
                        create: lines.map((line: any) => ({
                            accountId: line.accountId,
                            debit: Number(line.debit) || 0,
                            credit: Number(line.credit) || 0,
                        }))
                    }
                }
            });

            // Update account balances
            for (const line of lines) {
                const account = await tx.account.findUnique({ where: { id: line.accountId } });
                if (!account) continue;

                let balanceChange = 0;
                // Asset/Expense: Debit increases, Credit decreases
                if (["ASSET", "EXPENSE"].includes(account.type)) {
                    balanceChange = (Number(line.debit) || 0) - (Number(line.credit) || 0);
                } else {
                    // Liability/Equity/Revenue: Credit increases, Debit decreases
                    balanceChange = (Number(line.credit) || 0) - (Number(line.debit) || 0);
                }

                await tx.account.update({
                    where: { id: account.id },
                    data: { balance: account.balance + balanceChange }
                });
            }

            return journalEntry;
        });

        return NextResponse.json(entry, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
