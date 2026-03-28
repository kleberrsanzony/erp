"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function AccountingPage() {
    const [data, setData] = useState<{ accounts: any[], journalEntries: any[] }>({ accounts: [], journalEntries: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                let res = await fetch("/api/accounting");
                let jsonData = await res.json();

                // Auto-seed accounts if empty to show UI
                if (jsonData.accounts?.length === 0) {
                    await fetch("/api/accounts/seed", { method: "POST" }); // Dummy endpoint if we had one, ignoring for UI
                }
                setData(jsonData);
            } catch (e) {
                toast.error("Falha ao carregar dados contábeis");
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Livro-Razão Contábil</h2>
                <p className="text-muted-foreground">Plano de contas e lançamentos no livro-razão geral.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Plano de Contas</CardTitle>
                        <CardDescription>Saldos atuais das contas.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="p-4 text-center">Carregando...</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nome da Conta</TableHead>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead className="text-right">Saldo ($)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.accounts?.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-muted-foreground py-4">Nenhuma conta encontrada.</TableCell>
                                        </TableRow>
                                    ) : (
                                        data.accounts?.map((acc) => (
                                            <TableRow key={acc.id}>
                                                <TableCell className="font-medium">{acc.name}</TableCell>
                                                <TableCell><Badge variant="outline">{acc.type}</Badge></TableCell>
                                                <TableCell className="text-right font-medium">{acc.balance.toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Lançamentos Recentes</CardTitle>
                        <CardDescription>Últimas transações registradas.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="p-4 text-center">Carregando...</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Data</TableHead>
                                        <TableHead>Descrição</TableHead>
                                        <TableHead className="text-right">Valor ($)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.journalEntries?.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-muted-foreground py-4">Nenhum lançamento encontrado.</TableCell>
                                        </TableRow>
                                    ) : (
                                        data.journalEntries?.map((entry) => {
                                            // Sum debits for representation
                                            const amount = entry.lines.reduce((sum: number, l: any) => sum + (l.debit || 0), 0);
                                            return (
                                                <TableRow key={entry.id}>
                                                    <TableCell className="whitespace-nowrap">{new Date(entry.date).toLocaleDateString()}</TableCell>
                                                    <TableCell>{entry.description}</TableCell>
                                                    <TableCell className="text-right font-medium">{amount.toFixed(2)}</TableCell>
                                                </TableRow>
                                            )
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
