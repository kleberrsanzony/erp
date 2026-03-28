"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Truck, Package, Activity } from "lucide-react";

export default function ReportsPage() {
    const [sales, setSales] = useState<any[]>([]);
    const [purchases, setPurchases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            const sRes = await fetch("/api/sales/orders");
            const pRes = await fetch("/api/purchases/orders");

            if (sRes.ok) setSales(await sRes.ok ? await sRes.json() : []);
            if (pRes.ok) setPurchases(await pRes.ok ? await pRes.json() : []);
            setLoading(false);
        }
        fetchData();
    }, []);

    const totalSales = sales.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalPurchases = purchases.reduce((sum, order) => sum + order.totalAmount, 0);
    const netRevenue = totalSales - totalPurchases;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Relatórios de Negócios</h2>
                <p className="text-muted-foreground">Resumos financeiros e operacionais.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Receita Total de Vendas</CardTitle>
                        <Activity className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">R$ {totalSales.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">{sales.length} pedidos</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Custo Total de Compras</CardTitle>
                        <Activity className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">R$ {totalPurchases.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">{purchases.length} pedidos</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Valor Líquido</CardTitle>
                        <DollarSign className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${netRevenue >= 0 ? "text-green-600" : "text-red-600"}`}>
                            R$ {netRevenue.toFixed(2)}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
