import type { ReactNode } from "react";
import Sidebar from "./sidebar";

/** Estrutura com sidebar fixa + conteúdo. Usada pela home e pela escolha de categoria. */
export default function AppShell({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen bg-background">
            <Sidebar />
            <main className="min-w-0 flex-1">{children}</main>
        </div>
    );
}