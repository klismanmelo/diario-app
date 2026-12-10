"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { NotaResumo } from "@/app/services/anotacoes";
import NotaCard from "./nota-card";
import { tipos, type TipoId } from "./tipos";

type ListaAnotacoesProps = {
    notas: NotaResumo[];
    /** Id da anotação que acabou de ser salva (vem de ?salva=) */
    salvaId: string | null;
};

type Filtro = TipoId | "todas";

export default function ListaAnotacoes({ notas, salvaId }: ListaAnotacoesProps) {
    const [filtro, setFiltro] = useState<Filtro>("todas");
    const salva = salvaId ? notas.find((n) => n.id === salvaId) : undefined;

    const visiveis =
        filtro === "todas" ? notas : notas.filter((n) => n.tipoId === filtro);

    if (notas.length === 0) {
        return (
            <div className="mt-10 rounded-2xl bg-surface px-7 py-8">
                <p className="font-serif text-[24px] leading-8 text-foreground">
                    Nenhuma anotação ainda.
                </p>
                <p className="mt-2 text-[16px] leading-[26px] text-muted">
                    Quando você finalizar uma página, ela aparece aqui.
                </p>
                <Link
                    href="/pagina"
                    className="mt-6 inline-flex h-[41px] items-center rounded-full border border-line px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    Começar a escrever
                </Link>
            </div>
        );
    }

    const chips: { id: Filtro; label: string; cor?: string }[] = [
        { id: "todas", label: "Todas" },
        ...tipos.map((t) => ({ id: t.id, label: t.titulo, cor: t.cor })),
    ];

    return (
        <>
            {salva && (
                <p
                    role="status"
                    className="mt-8 rounded-xl border-l-[5px] border-accent bg-surface px-5 py-3 text-[14px] text-foreground"
                >
                    Anotação salva: <span className="font-medium">{salva.titulo}</span>.
                </p>
            )}

            <div role="group" aria-label="Filtrar por categoria" className="mt-8 flex flex-wrap gap-2">
                {chips.map((c) => {
                    const ativo = filtro === c.id;
                    return (
                        <button
                            key={c.id}
                            type="button"
                            aria-pressed={ativo}
                            onClick={() => setFiltro(c.id)}
                            style={{ "--cor": c.cor ?? "var(--accent)" } as CSSProperties}
                            className={`flex h-9 items-center gap-2 rounded-full border px-4 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cor)] ${ativo
                                ? "border-foreground bg-foreground text-background"
                                : "border-line text-muted hover:bg-surface hover:text-foreground"
                                }`}
                        >
                            {c.cor && (
                                <span
                                    className="size-2 rounded-full bg-[color:var(--cor)]"
                                    aria-hidden="true"
                                />
                            )}
                            {c.label}
                        </button>
                    );
                })}
            </div>

            <p className="mt-6 text-[14px] text-muted">
                {visiveis.length} {visiveis.length === 1 ? "anotação" : "anotações"}
            </p>

            {visiveis.length === 0 ? (
                <p className="mt-4 text-[16px] leading-[26px] text-muted">
                    Nenhuma anotação nesta categoria.
                </p>
            ) : (
                <ul className="mt-3 space-y-4">
                    {visiveis.map((nota) => (
                        <li key={nota.id}>
                            <NotaCard
                                nota={nota}
                                headingLevel="h2"
                                destaque={nota.id === salvaId}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
