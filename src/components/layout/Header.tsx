"use client";

import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogOut, Menu, User } from "lucide-react";

export function Header() {
    const pathname = usePathname();

    const path = pathname.split("/")[1];
    const titleMap: Record<string, string> = {
        dashboard: "Painel",
        customers: "Clientes",
        products: "Produtos",
        inventory: "Estoque",
        sales: "Vendas",
        purchases: "Compras",
        accounting: "Contabilidade",
        reports: "Relatórios"
    };
    const title = titleMap[path] || (path ? path.charAt(0).toUpperCase() + path.slice(1) : "Painel");

    return (
        <header className="h-14 border-b bg-background flex items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Alternar Menu</span>
                </Button>
                <h2 className="text-lg font-semibold">{title}</h2>
            </div>

            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                </Button>
                <form action="/api/auth/logout" method="POST">
                    <Button variant="ghost" size="icon" type="submit">
                        <LogOut className="h-5 w-5" />
                    </Button>
                </form>
            </div>
        </header>
    );
}
