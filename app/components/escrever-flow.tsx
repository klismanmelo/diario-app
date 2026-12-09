"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "./app-shell";
import Editor from "./editor";
import TipoPicker from "./tipo-picker";
import { tipos, type TipoId } from "./tipos";

/**
 * Mesma rota (/pagina), duas telas:
 *  - sem categoria escolhida → escolha de categoria COM sidebar
 *  - com categoria escolhida → editor em tela cheia, SEM sidebar (foco)
 */
export default function EscreverFlow() {
    const router = useRouter();
    const [tipoId, setTipoId] = useState<TipoId | null>(null);
    const tipo = tipos.find((t) => t.id === tipoId);

    if (tipo) {
        return (
            <Editor
                key={tipo.id}
                tipo={tipo}
                onVoltar={() => setTipoId(null)}
                onSalvo={(id) => router.push(`/anotacoes?salva=${encodeURIComponent(id)}`)}
            />
        );
    }

    return (
        <AppShell>
            <TipoPicker onSelect={setTipoId} />
        </AppShell>
    );
}
