import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import AppShell from "../components/app-shell";
import ExercicioCard from "../components/laboratorio/exercicio-card";
import { listarExercicios } from "@/app/actions/laboratorio";

async function ExerciciosComDados() {
    await connection(); // dados do banco, sempre na hora da requisição
    const exercicios = await listarExercicios();
    const emAndamento = exercicios.filter((e) => e.status === "em_andamento");
    const disponiveis = exercicios.filter((e) => e.status === "disponivel");
    const concluidos = exercicios.filter((e) => e.status === "concluido").length;

    if (emAndamento.length === 0 && disponiveis.length === 0) {
        return (
            <div className="mt-10 rounded-2xl bg-surface px-7 py-8">
                <p className="font-serif text-[24px] leading-8 text-foreground">
                    Nenhum exercício esperando por você.
                </p>
                <p className="mt-2 text-[16px] leading-[26px] text-muted">
                    Cadastre uma proposta com dois textos de referência para começar.
                    {concluidos > 0 && " Os exercícios que você já fez estão no histórico."}
                </p>
                <Link
                    href="/laboratorio/novo"
                    className="mt-6 inline-flex h-[41px] items-center rounded-full border border-line px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab"
                >
                    Cadastrar exercício
                </Link>
            </div>
        );
    }

    return (
        <>
            {emAndamento.length > 0 && (
                <section aria-labelledby="em-andamento" className="mt-10">
                    <h2 id="em-andamento" className="text-[13px] font-medium uppercase tracking-[0.08em] text-muted">
                        Continue de onde parou
                    </h2>
                    <ul className="mt-4 space-y-4">
                        {emAndamento.map((e) => (
                            <li key={e.id}>
                                <ExercicioCard exercicio={e} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {disponiveis.length > 0 && (
                <section aria-labelledby="disponiveis" className="mt-10">
                    <h2 id="disponiveis" className="text-[13px] font-medium uppercase tracking-[0.08em] text-muted">
                        Exercícios disponíveis
                    </h2>
                    <ul className="mt-4 space-y-4">
                        {disponiveis.map((e) => (
                            <li key={e.id}>
                                <ExercicioCard exercicio={e} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}

function Carregando() {
    return (
        <div className="mt-10 space-y-4" aria-hidden="true">
            {[0, 1].map((i) => (
                <div key={i} className="h-[124px] animate-pulse rounded-xl bg-surface" />
            ))}
        </div>
    );
}

export default function LaboratorioPage() {
    return (
        <AppShell>
            <div className="mx-auto w-full max-w-[793px] px-6 pb-16 pt-12 md:mx-0 md:pl-[72px] md:pr-8">
                <div className="flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <h1 className="font-serif text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground md:text-[52px]">
                            Laboratório de Escrita
                        </h1>
                        <p className="mt-3 max-w-[520px] text-[16px] leading-[26px] text-muted">
                            Uma proposta, dois textos de referência e espaço para pensar por escrito.
                            Sem estrutura obrigatória e sem nota.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/laboratorio/historico"
                            className="inline-flex h-[41px] items-center rounded-full border border-line px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                        >
                            Histórico
                        </Link>
                        <Link
                            href="/laboratorio/novo"
                            className="inline-flex h-[41px] items-center rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                        >
                            Cadastrar exercício
                        </Link>
                    </div>
                </div>

                <Suspense fallback={<Carregando />}>
                    <ExerciciosComDados />
                </Suspense>
            </div>
        </AppShell>
    );
}
