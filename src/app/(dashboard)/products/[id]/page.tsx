"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProductForm() {
    const router = useRouter();
    const params = useParams();
    const isEditing = !!params.id;

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        sku: "",
        name: "",
        description: "",
        price: "0",
        cost: "0"
    });

    const [margin, setMargin] = useState("0");
    const [profit, setProfit] = useState("0");

    useEffect(() => {
        if (isEditing) {
            const fetchProduct = async () => {
                const res = await fetch(`/api/products/${params.id}`);
                if (res.ok) {
                    const data = await res.json();
                    const p = data.price || 0;
                    const c = data.cost || 0;
                    const prof = p - c;
                    const marg = c > 0 ? ((prof / c) * 100) : 0;

                    setFormData({
                        sku: data.sku || "",
                        name: data.name || "",
                        description: data.description || "",
                        price: p.toString(),
                        cost: c.toString()
                    });
                    setProfit(prof.toString());
                    setMargin(marg.toFixed(2));
                }
            };
            fetchProduct();
        }
    }, [isEditing, params.id]);

    // Lógica de cálculo bidirecional
    const handleCostChange = (val: string) => {
        const c = parseFloat(val) || 0;
        const p = parseFloat(formData.price) || 0;
        const prof = p - c;
        const marg = c > 0 ? ((prof / c) * 100) : 0;

        setFormData({ ...formData, cost: val });
        setProfit(prof.toFixed(2));
        setMargin(marg.toFixed(2));
    };

    const handleMarginChange = (val: string) => {
        const marg = parseFloat(val) || 0;
        const c = parseFloat(formData.cost) || 0;
        const prof = c * (marg / 100);
        const p = c + prof;

        setMargin(val);
        setProfit(prof.toFixed(2));
        setFormData({ ...formData, price: p.toFixed(2) });
    };

    const handleProfitChange = (val: string) => {
        const prof = parseFloat(val) || 0;
        const c = parseFloat(formData.cost) || 0;
        const p = c + prof;
        const marg = c > 0 ? ((prof / c) * 100) : 0;

        setProfit(val);
        setMargin(marg.toFixed(2));
        setFormData({ ...formData, price: p.toFixed(2) });
    };

    const handlePriceChange = (val: string) => {
        const p = parseFloat(val) || 0;
        const c = parseFloat(formData.cost) || 0;
        const prof = p - c;
        const marg = c > 0 ? ((prof / c) * 100) : 0;

        setFormData({ ...formData, price: val });
        setProfit(prof.toFixed(2));
        setMargin(marg.toFixed(2));
    };

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const url = isEditing ? `/api/products/${params.id}` : "/api/products";
            const method = isEditing ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success(isEditing ? "Produto atualizado" : "Produto criado");
                router.push("/products");
            } else {
                const error = await res.json();
                toast.error(error.error || "Falha ao salvar produto");
            }
        } catch {
            toast.error("Ocorreu um erro ao salvar.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/products">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">
                        {isEditing ? "Editar Produto" : "Novo Produto"}
                    </h2>
                    <p className="text-muted-foreground">
                        {isEditing ? "Atualizar detalhes do produto existente." : "Adicionar um novo item de produto ao catálogo."}
                    </p>
                </div>
            </div>

            <Card className="shadow-lg border-2">
                <form onSubmit={onSubmit}>
                    <CardHeader>
                        <CardTitle>Informações do Produto</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="sku">Código SKU</Label>
                                <Input
                                    id="sku"
                                    value={formData.sku}
                                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                    placeholder="ex. PRD-001"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="name">Nome do Produto *</Label>
                                <Input
                                    id="name"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Nome do item"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Descrição</Label>
                            <Input
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Descrição do produto (opcional)"
                            />
                        </div>

                        <div className="space-y-4 pt-4 border-t">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Precificação (por Metro)</h3>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="cost" className="text-orange-600">1. Preço de Custo (R$)</Label>
                                    <Input
                                        id="cost"
                                        type="number"
                                        step="0.01"
                                        value={formData.cost}
                                        onChange={(e) => handleCostChange(e.target.value)}
                                        placeholder="0,00"
                                        className="border-orange-200 focus-visible:ring-orange-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="margin" className="text-blue-600">2. Margem (%)</Label>
                                    <Input
                                        id="margin"
                                        type="number"
                                        step="0.1"
                                        value={margin}
                                        onChange={(e) => handleMarginChange(e.target.value)}
                                        placeholder="%"
                                        className="border-blue-200 focus-visible:ring-blue-500 font-bold"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="profit" className="text-emerald-600">3. Lucro Bruto (R$)</Label>
                                    <Input
                                        id="profit"
                                        type="number"
                                        step="0.01"
                                        value={profit}
                                        onChange={(e) => handleProfitChange(e.target.value)}
                                        placeholder="R$"
                                        className="border-emerald-200 focus-visible:ring-emerald-500 font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="price" className="font-bold text-primary">Preço de Venda Final *</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.price}
                                        onChange={(e) => handlePriceChange(e.target.value)}
                                        placeholder="0,00"
                                        className="bg-primary/5 border-primary focus-visible:ring-primary text-lg font-black"
                                    />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between border-t bg-muted/50 p-6">
                        <Link href="/products">
                            <Button variant="ghost" type="button">Cancelar</Button>
                        </Link>
                        <Button type="submit" disabled={loading} className="px-8">
                            {loading ? "Salvando..." : "Salvar Produto"}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
