import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-screen bg-muted/20">
            <Sidebar />
            <div className="flex-1 flex flex-col md:ml-0 overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col">
                    <div className="flex-1">
                        {children}
                    </div>
                    <footer className="mt-auto pt-8 text-center text-sm text-muted-foreground">
                        desenvolvido por SANZONY TECH&trade;
                    </footer>
                </main>
            </div>
        </div>
    );
}
