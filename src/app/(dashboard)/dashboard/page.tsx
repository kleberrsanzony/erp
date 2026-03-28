import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, Package, ShoppingCart, AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils"; // Assuming a utility for currency formatting exists or I'll create one if not

export default async function DashboardPage() {
    // Fetch metrics in parallel
    const [
        totalRevenue,
        customerCount,
        salesCount,
        productCount,
        recentSales,
        lowStockProducts
    ] = await Promise.all([
        prisma.salesOrder.aggregate({
            _sum: { totalAmount: true }
        }),
        prisma.customer.count(),
        prisma.salesOrder.count(),
        prisma.product.count(),
        prisma.salesOrder.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { customer: true }
        }),
        prisma.stockLevel.findMany({
            where: { quantity: { lt: 10 } },
            take: 5,
            include: { product: true, warehouse: true }
        })
    ]);

    const revenueAmount = totalRevenue._sum.totalAmount || 0;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Visão Geral</h2>
                <p className="text-muted-foreground">O seu negócio num relance.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">R$ {revenueAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                        <p className="text-xs text-muted-foreground">Total acumulado de vendas</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Clientes</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{customerCount}</div>
                        <p className="text-xs text-muted-foreground">Clientes cadastrados</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Vendas</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{salesCount}</div>
                        <p className="text-xs text-muted-foreground">Total de pedidos realizados</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Produtos Ativos</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{productCount}</div>
                        <p className="text-xs text-muted-foreground">Itens no catálogo</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Vendas Recentes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recentSales.length > 0 ? (
                            <div className="space-y-4">
                                {recentSales.map((sale) => (
                                    <div key={sale.id} className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium leading-none">{sale.customer.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                                            </p>
                                        </div>
                                        <div className="font-medium text-sm">
                                            + R$ {sale.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">Nenhuma venda realizada recentemente.</p>
                        )}
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <CardTitle>Alertas de Estoque</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        {lowStockProducts.length > 0 ? (
                            <div className="space-y-4">
                                {lowStockProducts.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium leading-none">{item.product.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.warehouse.name}
                                            </p>
                                        </div>
                                        <div className="text-sm font-bold text-red-500">
                                            {item.quantity} un
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">Todo o estoque está em níveis normais.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

