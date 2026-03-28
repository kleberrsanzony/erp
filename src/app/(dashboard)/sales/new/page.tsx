"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft, Trash2, Plus, Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function CreateSalesOrder() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [customers, setCustomers] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);

    const [customerId, setCustomerId] = useState("");
    const [items, setItems] = useState<any[]>([{ productId: "", quantity: 1, unitPrice: 0 }]);
    const [searchQuery, setSearchQuery] = useState("");
    const [showResults, setShowResults] = useState(false);

    useEffect(() => {
        async function fetchData() {
            const custRes = await fetch("/api/customers");
            const prodRes = await fetch("/api/products");
            if (custRes.ok) setCustomers(await custRes.json());
            if (prodRes.ok) setProducts(await prodRes.json());
        }
        fetchData();
    }, []);

    const handleProductSelect = (index: number, productId: string) => {
        const product = products.find(p => p.id === productId);
        const newItems = [...items];
        newItems[index].productId = productId;
        if (product) {
            newItems[index].unitPrice = product.price;
        }
        setItems(newItems);
    };

    const addProductFromSearch = (product: any) => {
        // Check if product already exists in items
        const existingItemIndex = items.findIndex(item => item.productId === product.id);

        if (existingItemIndex !== -1) {
            const newItems = [...items];
            newItems[existingItemIndex].quantity += 1;
            setItems(newItems);
            toast.info(`${product.name} já está no pedido. Quantidade aumentada.`);
        } else {
            // If the last item is empty, replace it
            if (items.length === 1 && items[0].productId === "") {
                const newItems = [{ productId: product.id, quantity: 1, unitPrice: product.price }];
                setItems(newItems);
            } else {
                setItems([...items, { productId: product.id, quantity: 1, unitPrice: product.price }]);
            }
            toast.success(`${product.name} adicionado ao pedido.`);
        }
        setSearchQuery("");
        setShowResults(false);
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

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()))
    ).slice(0, 5);

    const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/sales/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customerId, items })
            });

            if (res.ok) {
                toast.success("Pedido de venda criado");
                router.push("/sales");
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
                <Link href="/sales">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Novo Pedido de Venda</h2>
                    <p className="text-muted-foreground">Gere um novo pedido de venda para um cliente.</p>
                </div>
            </div>

            <form onSubmit={onSubmit}>
                <div className="grid gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Detalhes do Cliente</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Label htmlFor="customer">Selecione o Cliente *</Label>
                                <Select onValueChange={(val: string | null) => setCustomerId(val || "")} value={customerId} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pesquise e selecione um cliente" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Itens do Pedido</CardTitle>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <div className="flex items-center border rounded-md bg-background px-3 h-9 w-[250px] md:w-[350px]">
                                        <Search className="h-4 w-4 mr-2 text-muted-foreground" />
                                        <input
                                            type="text"
                                            placeholder="Buscar por Nome ou SKU..."
                                            className="bg-transparent border-none outline-none text-sm w-full"
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setShowResults(true);
                                            }}
                                            onFocus={() => setShowResults(true)}
                                        />
                                    </div>

                                    {showResults && searchQuery && (
                                        <div className="absolute top-10 left-0 w-full bg-popover border rounded-md shadow-lg z-50 overflow-hidden">
                                            {filteredProducts.length > 0 ? (
                                                <div className="py-1">
                                                    {filteredProducts.map(p => (
                                                        <button
                                                            key={p.id}
                                                            type="button"
                                                            className="w-full text-left px-4 py-2 hover:bg-accent text-sm flex justify-between items-center"
                                                            onClick={() => addProductFromSearch(p)}
                                                        >
                                                            <div className="flex flex-col">
                                                                <span className="font-medium">{p.name}</span>
                                                                <span className="text-xs text-muted-foreground">{p.sku || "Sem SKU"}</span>
                                                            </div>
                                                            <span className="font-bold">R$ {p.price.toFixed(2)}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="px-4 py-2 text-sm text-muted-foreground">
                                                    Nenhum produto encontrado.
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                                    <Plus className="mr-2 h-4 w-4" /> Adicionar
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[40%]">Produto</TableHead>
                                        <TableHead>Quantidade</TableHead>
                                        <TableHead>Preço Unit. ($)</TableHead>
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
                            <Button type="submit" disabled={loading || !customerId || products.length === 0}>
                                {loading ? "Criando..." : "Confirmar Pedido"}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </form>
        </div>
    );
}
