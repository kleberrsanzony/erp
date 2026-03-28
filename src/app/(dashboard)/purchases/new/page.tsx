"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft, Trash2, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function CreatePurchaseOrder() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);

    const [supplierId, setSupplierId] = useState("");
    const [items, setItems] = useState<any[]>([{ productId: "", quantity: 1, unitPrice: 0 }]);

    useEffect(() => {
        async function fetchData() {
            // First try to fetch suppliers
            let supRes = await fetch("/api/purchases/suppliers");
            let supData = await supRes.json();

            // Auto-create a default supplier if none exists to streamline testing
            if (supData.length === 0) {
                await fetch("/api/purchases/suppliers", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: "Fornecedor Padrão", contactEmail: "fornecedor@exemplo.com" })
                });
                supRes = await fetch("/api/purchases/suppliers");
                supData = await supRes.json();
            }
            setSuppliers(supData);

            const prodRes = await fetch("/api/products");
            if (prodRes.ok) setProducts(await prodRes.json());
        }
        fetchData();
    }, []);

    const handleProductSelect = (index: number, productId: string) => {
        const product = products.find(p => p.id === productId);
        const newItems = [...items];
        newItems[index].productId = productId;
        if (product) {
            newItems[index].unitPrice = product.cost || 0; // Prefill cost
        }
        setItems(newItems);
    };

    const updateItem = (index: number, field: string, value: number) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { productId: "", quantity: 1, unitPrice: 0 }]);
    };

    const removeItem = (index: number) => {
        if (items.length === 1) return;
        const newItems = items.filter((_, i) => i !== index);
        setItems(newItems);
    };

    const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/purchases/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ supplierId, items })
            });

            if (res.ok) {
                toast.success("Pedido de compra criado");
                router.push("/purchases");
            } else {
                const error = await res.json();
                toast.error(error.error || "Falha ao criar o pedido");
            }
        } catch {
            toast.error("Ocorreu um erro ao salvar.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/purchases">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Novo Pedido de Compra</h2>
                    <p className="text-muted-foreground">Gere um novo pedido de compra para um fornecedor.</p>
                </div>
            </div>

            <form onSubmit={onSubmit}>
                <div className="grid gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Detalhes do Fornecedor</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Label htmlFor="supplier">Selecione o Fornecedor *</Label>
                                <Select onValueChange={(val: string | null) => setSupplierId(val || "")} value={supplierId} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pesquise e selecione um fornecedor" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suppliers.map(s => (
                                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Itens do Pedido</CardTitle>
                            <Button type="button" variant="outline" size="sm" onClick={addItem}>
                                <Plus className="mr-2 h-4 w-4" /> Adicionar Item
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[40%]">Produto</TableHead>
                                        <TableHead>Quantidade</TableHead>
                                        <TableHead>Custo Unit. ($)</TableHead>
                                        <TableHead>Total ($)</TableHead>
                                        <TableHead></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.map((item, index) => (
                                        <TableRow key={index}>
                                            <TableCell>
                                                <Select onValueChange={(val: string | null) => handleProductSelect(index, val || "")} value={item.productId} required>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecione o Produto" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {products.map(p => (
                                                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                                                    required
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={item.unitPrice}
                                                    onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                                                    required
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {(item.quantity * item.unitPrice).toFixed(2)}
                                            </TableCell>
                                            <TableCell>
                                                <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)} disabled={items.length === 1}>
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <div className="flex justify-end mt-4 text-xl font-bold">
                                Total: ${totalAmount.toFixed(2)}
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-end pt-6 border-t">
                            <Button type="submit" disabled={loading || !supplierId || products.length === 0}>
                                {loading ? "Criando..." : "Confirmar Pedido de Compra"}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </form>
        </div>
    );
}
