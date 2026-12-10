"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gerarExercicio } from "@/app/actions/laboratorio";
import { CATEGORIAS, NIVEIS, ehCategoria, ehNivel } from "@/app/libs/laboratorio";

const campo =
    "mt-2 block w-full rounded-lg border border-line bg-background px-4 py-2.5 text-[16px] leading-6 text-foreground focus:border-lab focus:outline-none disabled:opacity-60";

const ETAPAS = [
    "Olhando os exercícios recentes",
    "Escolhendo um tema",
    "Escrevendo a proposta",
    "Buscando e conferindo duas referências",
];

/**
 * Ações do topo do Laboratório: histórico, cadastro manual e geração por IA.
 * O painel de geração abre logo abaixo, ocupando a linha inteira.
 */
export default function AcoesLaboratorio() {
    const router = useRouter();
    const [aberto, setAberto] = useState(false);
    const [categoria, setCategoria] = useState("");
    const [nivel, setNivel] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const [gerando, startTransition] = useTransition();
    const [segundos, setSegundos] = useState(0);

    useEffect(() => {
        if (!gerando) return;
        const inicio = Date.now();
        const t = setInterval(() => setSegundos(Math.floor((Date.now() - inicio) / 1000)), 1000);
        return () => {
            clearInterval(t);
            setSegundos(0);
        };
    }, [gerando]);

    function gerar() {
        setErro(null);
        startTransition(async () => {
            const r = await gerarExercicio(
                ehCategoria(categoria) ? categoria : undefined,
                ehNivel(nivel) ? nivel : undefined,
            );
            if (r.ok) {
                router.push(`/laboratorio/${r.id}`);
            } else {
                setErro(r.error);
            }
        });
    }

    // Aproximação visual do andamento: as etapas reais não são transmitidas.
    const etapa = Math.min(ETAPAS.length - 1, Math.floor(segundos / 12));

    return (
        <>
            <div className="flex flex-wrap gap-3">
                <Link
                    href="/laboratorio/historico"
                    className="inline-flex h-[41px] items-center rounded-full border border-line px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                >
                    Histórico
                </Link>
                <Link
                    href="/laboratorio/novo"
                    className="inline-flex h-[41px] items-center rounded-full border border-line px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                >
                    Cadastrar à mão
                </Link>
                <button
                    type="button"
                    onClick={() => setAberto((a) => !a)}
                    aria-expanded={aberto}
                    aria-controls="painel-gerar"
                    disabled={gerando}
                    className="inline-flex h-[41px] items-center rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab disabled:opacity-60"
                >
                    Gerar exercício
                </button>
            </div>

            {aberto && (
                <section
                    id="painel-gerar"
                    aria-labelledby="painel-gerar-titulo"
                    className="w-full rounded-2xl bg-surface px-7 py-6"
                >
                    <h2 id="painel-gerar-titulo" className="font-serif text-[24px] leading-8 text-foreground">
                        Gerar um exercício com IA
                    </h2>
                    <p className="mt-1 text-[15px] leading-6 text-muted">
                        O agente escolhe um tema, escreve a proposta e busca duas referências reais na
                        Wikipédia. Deixe em branco para ele escolher.
                    </p>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <label className="block">
                            <span className="text-[14px] font-medium text-foreground">Categoria</span>
                            <select
                                value={categoria}
                                onChange={(e) => setCategoria(e.target.value)}
                                disabled={gerando}
                                className={campo}
                            >
                                <option value="">Qualquer uma</option>
                                {Object.entries(CATEGORIAS).map(([valor, rotulo]) => (
                                    <option key={valor} value={valor}>
                                        {rotulo}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="block">
                            <span className="text-[14px] font-medium text-foreground">Nível</span>
                            <select
                                value={nivel}
                                onChange={(e) => setNivel(e.target.value)}
                                disabled={gerando}
                                className={campo}
                            >
                                <option value="">Qualquer um</option>
                                {Object.entries(NIVEIS).map(([valor, rotulo]) => (
                                    <option key={valor} value={valor}>
                                        {rotulo}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {gerando ? (
                        <div role="status" aria-live="polite" className="mt-6 flex items-start gap-3">
                            <span
                                className="mt-1.5 size-2.5 shrink-0 animate-pulse rounded-full bg-lab"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-[15px] font-medium text-foreground">{ETAPAS[etapa]}…</p>
                                <p className="mt-0.5 text-[14px] leading-[22px] text-muted">
                                    {segundos} s. Com o modelo local, isso costuma levar de 30 s a 2 min.
                                    Você pode continuar nesta página.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={gerar}
                                className="inline-flex h-[41px] items-center rounded-full bg-lab px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                            >
                                {erro ? "Tentar de novo" : "Gerar"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setAberto(false);
                                    setErro(null);
                                }}
                                className="inline-flex h-[41px] items-center rounded-full px-4 text-[14px] font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                            >
                                Cancelar
                            </button>
                        </div>
                    )}

                    {erro && !gerando && (
                        <p role="alert" className="mt-4 rounded-lg border border-line px-4 py-3 text-[14px] leading-[22px] text-foreground">
                            {erro}
                        </p>
                    )}
                </section>
            )}
        </>
    );
}
