import { Suspense } from "react";
import Link from "next/link";
import { exigirUsuario } from "@/app/libs/sessao";
import AppShell from "../components/app-shell";
import ListaAnotacoes from "../components/lista-anotacoes";
import { listarEntradas } from "@/app/services/anotacoes";

type PageProps = {
    searchParams: Promise<{ salva?: string | string[] }>;
};

async function AnotacoesComDados({ searchParams }: PageProps) {
    const usuario = await exigirUsuario(); // sessão: só na hora da requisição
    const [{ salva }, notas] = await Promise.all([searchParams, listarEntradas(usuario.id)]);
    const salvaId = typeof salva === "string" ? salva : null;

    return <ListaAnotacoes notas={notas} salvaId={salvaId} />;
}

function Carregando() {
    return (
        <div className="mt-10 space-y-4" aria-hidden="true">
            {[0, 1, 2].map((i) => (
                <div key={i} className="h-[124px] animate-pulse rounded-xl bg-surface" />
            ))}
        </div>
    );
}

export default function AnotacoesPage(props: PageProps) {
    return (
        <AppShell>
            <div className="mx-auto w-full max-w-[793px] px-6 pb-16 pt-12 md:mx-0 md:pl-[72px] md:pr-8">
                <div className="flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <h1 className="font-serif text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground md:text-[52px]">
                            Minhas anotações
                        </h1>
                        <p className="mt-3 max-w-[520px] text-[16px] leading-[26px] text-muted">
                            Tudo o que você escreveu, da edição mais recente para a mais antiga.
                        </p>
                    </div>

                    <Link
                        href="/pagina"
                        className="inline-flex h-[41px] items-center rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                    >
                        Nova anotação
                    </Link>
                </div>

                <Suspense fallback={<Carregando />}>
                    <AnotacoesComDados searchParams={props.searchParams} />
                </Suspense>
            </div>
        </AppShell>
    );
}
