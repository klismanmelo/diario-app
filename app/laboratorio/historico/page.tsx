import { Suspense } from "react";
import Link from "next/link";
import { exigirUsuario } from "@/app/libs/sessao";
import AppShell from "../../components/app-shell";
import ExercicioCard from "../../components/laboratorio/exercicio-card";
import { listarExercicios } from "@/app/services/laboratorio";

async function HistoricoComDados() {
    const usuario = await exigirUsuario(); // sessão: só na hora da requisição
    const concluidos = await listarExercicios(usuario.id, "concluido");

    if (concluidos.length === 0) {
        return (
            <div className="mt-10 rounded-2xl bg-surface px-7 py-8">
                <p className="font-serif text-[24px] leading-8 text-foreground">
                    Nenhum exercício concluído ainda.
                </p>
                <p className="mt-2 text-[16px] leading-[26px] text-muted">
                    Quando você finalizar um exercício, ele fica guardado aqui com a proposta, as
                    referências e o seu texto.
                </p>
            </div>
        );
    }

    return (
        <>
            <p className="mt-8 text-[14px] text-muted">
                {concluidos.length} {concluidos.length === 1 ? "exercício concluído" : "exercícios concluídos"}
            </p>
            <ul className="mt-3 space-y-4">
                {concluidos.map((e) => (
                    <li key={e.id}>
                        <ExercicioCard exercicio={e} headingLevel="h2" />
                    </li>
                ))}
            </ul>
        </>
    );
}

export default function HistoricoPage() {
    return (
        <AppShell>
            <div className="mx-auto w-full max-w-[793px] px-6 pb-16 pt-12 md:mx-0 md:pl-[72px] md:pr-8">
                <Link
                    href="/laboratorio"
                    className="inline-flex items-center gap-2 text-[15px] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M10 3.5 5.5 8l4.5 4.5" />
                    </svg>
                    Laboratório
                </Link>
                <h1 className="mt-6 font-serif text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground md:text-[52px]">
                    Histórico
                </h1>
                <p className="mt-3 max-w-[520px] text-[16px] leading-[26px] text-muted">
                    Os exercícios que você concluiu, do mais recente para o mais antigo.
                </p>

                <Suspense fallback={<div className="mt-10 h-[124px] animate-pulse rounded-xl bg-surface" aria-hidden="true" />}>
                    <HistoricoComDados />
                </Suspense>
            </div>
        </AppShell>
    );
}
