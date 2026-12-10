"use client";

import { useState } from "react";
import type { Referencia } from "@/app/services/laboratorio";
import { ORIGENS_REFERENCIA } from "@/app/libs/laboratorio";

const formatDia = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
});

/** Painel com as referências do exercício, uma por aba. */
export default function Referencias({ referencias }: { referencias: Referencia[] }) {
    const [ativa, setAtiva] = useState(0);
    const ref = referencias[ativa];

    if (referencias.length === 0) {
        return <p className="text-[14px] text-muted">Este exercício não tem referências.</p>;
    }

    return (
        <div>
            <div role="tablist" aria-label="Textos de referência" className="flex gap-2">
                {referencias.map((r, i) => {
                    const selecionada = i === ativa;
                    return (
                        <button
                            key={r.id}
                            id={`aba-ref-${i}`}
                            type="button"
                            role="tab"
                            aria-selected={selecionada}
                            aria-controls={`painel-ref-${i}`}
                            tabIndex={selecionada ? 0 : -1}
                            onClick={() => setAtiva(i)}
                            onKeyDown={(e) => {
                                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                                const passo = e.key === "ArrowRight" ? 1 : -1;
                                const proxima = (i + passo + referencias.length) % referencias.length;
                                setAtiva(proxima);
                                document.getElementById(`aba-ref-${proxima}`)?.focus();
                            }}
                            className={`h-9 rounded-full border px-4 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab ${selecionada
                                ? "border-foreground bg-foreground text-background"
                                : "border-line text-muted hover:bg-surface hover:text-foreground"
                                }`}
                        >
                            Texto {r.posicao}
                        </button>
                    );
                })}
            </div>

            {ref && (
                <article
                    id={`painel-ref-${ativa}`}
                    role="tabpanel"
                    aria-labelledby={`aba-ref-${ativa}`}
                    className="mt-5"
                >
                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-lab">
                        {ORIGENS_REFERENCIA[ref.origem]}
                        {ref.tipoMaterial ? ` · ${ref.tipoMaterial}` : ""}
                    </p>
                    <h3 className="mt-2 font-serif text-[24px] leading-8 text-foreground">
                        {ref.titulo}
                    </h3>
                    {ref.autor && (
                        <p className="mt-1 text-[14px] text-muted">
                            {/* A síntese não é atribuída ao autor da fonte. */}
                            {ref.origem === "sintese" ? `Autoria da fonte: ${ref.autor}` : ref.autor}
                        </p>
                    )}

                    <div className="mt-4 space-y-4 font-serif text-[18px] leading-[1.6] text-foreground/90">
                        {ref.conteudo.split(/\n{2,}/).map((p, i) => (
                            <p key={i} className="whitespace-pre-line">
                                {p}
                            </p>
                        ))}
                    </div>

                    <dl className="mt-6 space-y-1.5 border-t border-line pt-4 text-[13px] leading-5 text-muted">
                        <div>
                            <dt className="inline text-foreground">Fonte: </dt>
                            <dd className="inline">{ref.fonte}</dd>
                        </div>
                        {ref.publicadoEm && (
                            <div>
                                <dt className="inline text-foreground">Publicação: </dt>
                                <dd className="inline">{ref.publicadoEm}</dd>
                            </div>
                        )}
                        <div>
                            <dt className="inline text-foreground">Consultado em: </dt>
                            <dd className="inline">{formatDia.format(new Date(ref.consultadoEm))}</dd>
                        </div>
                        {ref.url && (
                            <div>
                                <a
                                    href={ref.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="break-all text-lab underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab"
                                >
                                    Abrir a fonte original
                                </a>
                            </div>
                        )}
                    </dl>
                </article>
            )}
        </div>
    );
}
