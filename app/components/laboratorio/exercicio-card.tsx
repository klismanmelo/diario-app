import Link from "next/link";
import type { ExercicioResumo } from "@/app/services/laboratorio";
import { CATEGORIAS, NIVEIS, ORIGENS_EXERCICIO, STATUS } from "@/app/libs/laboratorio";

type ExercicioCardProps = {
    exercicio: ExercicioResumo;
    headingLevel?: "h2" | "h3";
};

/** Card de exercício, no mesmo formato do card de anotação. */
export default function ExercicioCard({ exercicio, headingLevel = "h3" }: ExercicioCardProps) {
    const Heading = headingLevel;
    const andamento = exercicio.status === "em_andamento";

    return (
        <Link
            href={`/laboratorio/${exercicio.id}`}
            className="block rounded-xl border-l-[5px] border-lab bg-surface py-[18px] pl-6 pr-8 transition-colors hover:bg-[#1e242e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab"
        >
            <p className="flex flex-wrap items-center gap-x-2 text-[13px] leading-5 text-muted">
                <span className="text-lab">{CATEGORIAS[exercicio.categoria]}</span>
                <span aria-hidden="true">·</span>
                <span>{NIVEIS[exercicio.nivel]}</span>
                <span aria-hidden="true">·</span>
                <span>{exercicio.data}</span>
                {exercicio.origem === "ia" && (
                    <>
                        <span aria-hidden="true">·</span>
                        <span>{ORIGENS_EXERCICIO.ia}</span>
                    </>
                )}
                {andamento && (
                    <span className="ml-1 rounded-full border border-line px-2 text-[12px] text-foreground">
                        {STATUS.em_andamento}
                    </span>
                )}
            </p>
            <Heading className="mt-1 font-serif text-[24px] leading-8 text-foreground">
                {exercicio.titulo}
            </Heading>
            <p className="mt-2 line-clamp-2 font-serif text-[17px] italic leading-[26px] text-muted">
                {exercicio.questaoCentral}
            </p>
        </Link>
    );
}
