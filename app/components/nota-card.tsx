import Link from "next/link";
import type { CSSProperties } from "react";
import type { NotaResumo } from "@/app/services/anotacoes";
import { tipoPorId } from "./tipos";

type NotaCardProps = {
    nota: NotaResumo;
    /** Destaca o card (ex.: anotação que acabou de ser salva) */
    destaque?: boolean;
    headingLevel?: "h2" | "h3";
};

/** Card de anotação: borda colorida pela categoria, data, título e trecho. */
export default function NotaCard({ nota, destaque = false, headingLevel = "h3" }: NotaCardProps) {
    const tipo = tipoPorId(nota.tipoId);
    const Heading = headingLevel;

    return (
        <Link
            href={`/anotacoes/${nota.id}`}
            style={{ "--cor": tipo?.cor ?? "var(--border)" } as CSSProperties}
            className={`block rounded-xl border-l-[5px] border-[color:var(--cor)] bg-surface py-[18px] pl-6 pr-8 transition-colors hover:bg-[#1e242e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cor)] ${destaque ? "ring-1 ring-[color:var(--cor)]" : ""}`}
        >
            <p className="text-[13px] leading-5 text-muted">
                {tipo ? (
                    <>
                        <span className="text-[color:var(--cor)]">{tipo.titulo}</span>, {nota.data}
                    </>
                ) : (
                    nota.data
                )}
            </p>
            <Heading className="mt-1 font-serif text-[24px] leading-8 text-foreground">
                {nota.titulo}
            </Heading>
            <p className="mt-2 line-clamp-2 text-[16px] leading-[26px] text-muted">
                {nota.trecho}
            </p>
        </Link>
    );
}
