import Link from "next/link";
import type { ExercicioCompleto } from "@/app/services/laboratorio";
import Proposta from "./proposta";
import Referencias from "./referencias";

const formatDia = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
});

function formatDuracao(segundos: number) {
    const min = Math.round(segundos / 60);
    if (min < 1) return "menos de 1 minuto";
    if (min < 60) return `${min} ${min === 1 ? "minuto" : "minutos"}`;
    const h = Math.floor(min / 60);
    const resto = min % 60;
    return resto ? `${h} h ${resto} min` : `${h} h`;
}

/** Registro de um exercício concluído: proposta, referências e o texto, só leitura. */
export default function ExercicioConcluido({
    exercicio,
    acabouDeConcluir,
}: {
    exercicio: ExercicioCompleto;
    acabouDeConcluir: boolean;
}) {
    const resposta = exercicio.resposta;

    return (
        <div className="mx-auto w-full max-w-[793px] px-6 pb-16 pt-12 md:mx-0 md:pl-[72px] md:pr-8">
            <Link
                href="/laboratorio/historico"
                className="inline-flex items-center gap-2 text-[15px] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
            >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10 3.5 5.5 8l4.5 4.5" />
                </svg>
                Histórico
            </Link>

            {acabouDeConcluir && (
                <p
                    role="status"
                    className="mt-6 rounded-xl border-l-[5px] border-lab bg-surface px-5 py-3 text-[14px] text-foreground"
                >
                    Exercício finalizado e salvo no seu histórico.
                </p>
            )}

            <div className="mt-8">
                <Proposta exercicio={exercicio} />
            </div>

            <section aria-labelledby="seu-texto" className="mt-12">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
                    <h2 id="seu-texto" className="font-serif text-[28px] leading-9 text-foreground">
                        Seu texto
                    </h2>
                    {resposta && (
                        <p className="text-[13px] text-muted">
                            {resposta.concluidoEm
                                ? `Concluído em ${formatDia.format(new Date(resposta.concluidoEm))}`
                                : ""}
                            {resposta.segundosEscrevendo > 0
                                ? ` · ${formatDuracao(resposta.segundosEscrevendo)} de escrita`
                                : ""}
                        </p>
                    )}
                </div>
                <div className="mt-6 whitespace-pre-wrap font-serif text-[20px] leading-[1.6] text-foreground">
                    {resposta?.conteudo || <span className="text-muted">Sem texto.</span>}
                </div>
            </section>

            <section aria-labelledby="referencias-titulo" className="mt-14 rounded-2xl bg-surface px-7 py-6">
                <h2 id="referencias-titulo" className="mb-5 font-serif text-[28px] leading-9 text-foreground">
                    Textos de referência
                </h2>
                <Referencias referencias={exercicio.referencias} />
            </section>
        </div>
    );
}
