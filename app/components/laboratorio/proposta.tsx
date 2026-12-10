import type { ExercicioCompleto } from "@/app/services/laboratorio";
import { CATEGORIAS, NIVEIS, ORIGENS_EXERCICIO } from "@/app/libs/laboratorio";

/** Tema, categoria, nível, contexto, objetivo e questão central do exercício. */
export default function Proposta({
    exercicio,
    compacta = false,
}: {
    exercicio: ExercicioCompleto;
    /** Versão enxuta, para o topo do editor */
    compacta?: boolean;
}) {
    return (
        <section aria-labelledby="proposta-titulo">
            <p className="flex flex-wrap items-center gap-x-2 text-[14px] font-medium text-lab">
                <span className="size-2 rounded-full bg-lab" aria-hidden="true" />
                {CATEGORIAS[exercicio.categoria]}
                <span className="text-muted" aria-hidden="true">·</span>
                <span className="text-muted">Nível: {NIVEIS[exercicio.nivel]}</span>
                {exercicio.origem === "ia" && (
                    <span className="ml-1 rounded-full border border-line px-2 text-[12px] font-normal text-muted">
                        {ORIGENS_EXERCICIO.ia}
                    </span>
                )}
            </p>

            <h1
                id="proposta-titulo"
                className={`mt-3 font-serif font-normal leading-[1.12] tracking-[-0.02em] text-foreground ${compacta ? "text-[32px] md:text-[38px]" : "text-[40px] md:text-[48px]"}`}
            >
                {exercicio.titulo}
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-muted">Tema: {exercicio.tema}</p>

            <blockquote className="mt-7 rounded-xl border-l-[5px] border-lab bg-surface px-6 py-5">
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                    Questão central
                </p>
                <p className="mt-2 font-serif text-[22px] italic leading-[1.45] text-foreground">
                    {exercicio.questaoCentral}
                </p>
            </blockquote>

            {compacta ? (
                <details className="group mt-5 text-[16px] leading-[26px] text-muted">
                    <summary className="cursor-pointer list-none text-[14px] font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab">
                        <span className="group-open:hidden">Ver contexto</span>
                        <span className="hidden group-open:inline">Esconder contexto</span>
                    </summary>
                    <Contexto exercicio={exercicio} />
                </details>
            ) : (
                <div className="mt-7 text-[16px] leading-[26px] text-muted">
                    <Contexto exercicio={exercicio} />
                </div>
            )}
        </section>
    );
}

function Contexto({ exercicio }: { exercicio: ExercicioCompleto }) {
    return (
        <div className="mt-3 space-y-4">
            <div>
                <h2 className="text-[13px] font-medium uppercase tracking-[0.08em] text-foreground">
                    Contexto
                </h2>
                <p className="mt-1.5 whitespace-pre-line">{exercicio.contexto}</p>
            </div>
            {exercicio.objetivo && (
                <div>
                    <h2 className="text-[13px] font-medium uppercase tracking-[0.08em] text-foreground">
                        Objetivo da reflexão
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line">{exercicio.objetivo}</p>
                </div>
            )}
        </div>
    );
}
