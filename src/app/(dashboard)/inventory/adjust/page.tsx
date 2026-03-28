"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function StockAdjustmentPage() {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState<any[]>([]);
    const [warehouses, setWarehouses] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        productId: "",
        warehouseId: "",
        type: "ADJUSTMENT",
        quantity: "",
        reference: ""
    });

    useEffect(() => {
        async function fetchData() {
            const pRes = await fetch("/api/products");
            const wRes = await fetch("/api/warehouses");

            if (pRes.ok) setProducts(await pRes.json());
            if (wRes.ok) {
                const whs = await wRes.json();
                setWarehouses(whs);
                // If there are no warehouses, create a default one
                if (whs.length === 0) {
                    const createWRes = await fetch("/api/warehouses", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ name: "Armazém Principal", location: "Sede" })
                    });
                    if (createWRes.ok) {
                        const newWh = await createWRes.json();
                        setWarehouses([newWh]);
                        setFormData(prev => ({ ...prev, warehouseId: newWh.id }));
                    }
                } else if (whs.length === 1) {
                    setFormData(prev => ({ ...prev, warehouseId: whs[0].id }));
                }
            }
        }
        fetchData();
    }, []);

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/inventory", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success("Ajuste de estoque concluído");
                router.push("/inventory");
            } else {
                const error = await res.json();
                toast.error(error.error || "Falha ao ajustar estoque");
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
                <Link href="/inventory">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Ajuste de Estoque</h2>
                    <p className="text-muted-foreground">Ajuste manualmente as quantidades de estoque.</p>
                </div>
            </div>

            <Card>
                <form onSubmit={onSubmit}>
                    <CardHeader>
                        <CardTitle>Detalhe do Ajuste</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="productId">Produto *</Label>
                                <Select onValueChange={(val: string | null) => setFormData({ ...formData, productId: val || "" })} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o Produto" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {products.map(p => (
                                            <SelectItem key={p.id} value={p.id}>{p.name} ({p.sku})</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="warehouseId">Armazém *</Label>
                                <Select onValueChange={(val: string | null) => setFormData({ ...formData, warehouseId: val || "" })} value={formData.warehouseId} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o Armazém" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {warehouses.map(w => (
                                            <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="type">Tipo de Movimentação *</Label>
                                <Select onValueChange={(val: string | null) => setFormData({ ...formData, type: val as "IN" | "OUT" | "ADJUSTMENT" })} defaultValue="ADJUSTMENT" required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Tipo" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="IN">Entrada (+)</SelectItem>
                                        <SelectItem value="OUT">Saída (-)</SelectItem>
                                        <SelectItem value="ADJUSTMENT">Ajuste</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity">Alteração de Quantidade *</Label>
                                <Input
                                    id="quantity"
                                    type="number"
                                    required
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                    placeholder="ex. 50"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="reference">Referência / Nota</Label>
                            <Input
                                id="reference"
                                value={formData.reference}
                                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                                placeholder="Motivo do ajuste"
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                        <Link href="/inventory">
                            <Button variant="ghost" type="button">Cancelar</Button>
                        </Link>
                        <Button type="submit" disabled={loading || products.length === 0}>
                            {loading ? "Processando..." : "Confirmar Ajuste"}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
