"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, ArrowRightLeft } from "lucide-react";
import { toast } from "sonner";

export default function InventoryPage() {
    const [stockLevels, setStockLevels] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStockLevels();
    }, []);

    async function fetchStockLevels() {
        try {
            const res = await fetch("/api/inventory");
            if (res.ok) {
                setStockLevels(await res.json());
            }
        } catch (e) {
            toast.error("Falha ao carregar o estoque");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Estoque</h2>
                    <p className="text-muted-foreground">Monitore os níveis de estoque em todos os seus armazéns.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/inventory/adjust">
                        <Button>
                            <ArrowRightLeft className="mr-2 h-4 w-4" /> Ajuste de Estoque
                        </Button>
                    </Link>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Níveis de Estoque Atuais</CardTitle>
                    <CardDescription>Visão em tempo real das quantidades em estoque por armazém.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center p-8">Carregando...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produto</TableHead>
                                    <TableHead>SKU</TableHead>
                                    <TableHead>Armazém</TableHead>
                                    <TableHead className="text-right">Quantidade</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stockLevels.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                                            Nenhum dado de estoque disponível. Faça um ajuste de estoque para iniciar o inventário.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    stockLevels.map((level) => (
                                        <TableRow key={level.id}>
                                            <TableCell className="font-medium">{level.product.name}</TableCell>
                                            <TableCell>{level.product.sku}</TableCell>
                                            <TableCell>{level.warehouse.name}</TableCell>
                                            <TableCell className={`text-right font-medium ${level.quantity < 10 ? 'text-red-500' : 'text-green-600'}`}>
                                                {level.quantity}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
