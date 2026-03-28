"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Users,
    Package,
    Boxes,
    ShoppingCart,
    Truck,
    FileText,
    PieChart
} from "lucide-react";

const navItems = [
    { href: "/dashboard", label: "Painel", icon: LayoutDashboard },
    { href: "/customers", label: "Clientes", icon: Users },
    { href: "/products", label: "Produtos", icon: Package },
    { href: "/inventory", label: "Estoque", icon: Boxes },
    { href: "/sales", label: "Vendas", icon: ShoppingCart },
    { href: "/purchases", label: "Compras", icon: Truck },
    { href: "/accounting", label: "Contabilidade", icon: FileText },
    { href: "/reports", label: "Relatórios", icon: PieChart },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-64 border-r bg-background hidden md:flex flex-col h-full">
            <div className="h-14 flex items-center border-b px-4">
                <h1 className="text-xl font-bold tracking-tight">SYSMAD</h1>
            </div>
            <nav className="flex-1 overflow-y-auto py-4">
                <ul className="space-y-1 px-2">
                    {navItems.map((item) => (
                        <li key={item.href}>
                            <Link href={item.href}>
                                <span
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-muted",
                                        pathname.startsWith(item.href) ? "bg-muted text-primary" : "text-muted-foreground"
                                    )}
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.label}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
}
