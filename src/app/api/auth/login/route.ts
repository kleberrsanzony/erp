import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { login } from "@/lib/auth";

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json(); // identifier is passed as 'email' from frontend for now

        if (!email || !password) {
            return NextResponse.json({ error: "Nome de usuário/E-mail e Senha são obrigatórios" }, { status: 400 });
        }

        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: email },
                    { username: email }
                ]
            },
        });

        if (!user) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        await login({ id: user.id, email: user.email, role: user.role });

        return NextResponse.json({ message: "Logged in successfully", user: { id: user.id, name: user.name, email: user.email, role: user.role } }, { status: 200 });
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
