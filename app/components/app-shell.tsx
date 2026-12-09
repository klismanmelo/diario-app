import type { ReactNode } from "react";
import MobileNav from "./mobile-nav";
import Sidebar from "./sidebar";

/** Estrutura com sidebar fixa + conteúdo. No celular, troca a sidebar por cabeçalho e barra inferior. */
export default function AppShell({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen bg-background">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
                <MobileNav />
                <main className="min-w-0 flex-1 pb-24 md:pb-0">{children}</main>
            </div>
        </div>
    );
}
