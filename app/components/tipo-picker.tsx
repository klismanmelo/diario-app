"use client";

import type { CSSProperties } from "react";
import { tipos, type TipoId } from "./tipos";

type TipoPickerProps = {
    onSelect: (id: TipoId) => void;
};

export default function TipoPicker({ onSelect }: TipoPickerProps) {
    return (
        <div className="mx-auto w-full max-w-[720px] px-6 pb-16 pt-12">
            <h1 className="font-serif text-[52px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground">
                Sobre o que você quer escrever?
            </h1>

            <p className="mt-3 max-w-[520px] text-[16px] leading-[26px] text-muted">
                Escolha um ponto de partida. Você pode escrever o que quiser dentro
                dele.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {tipos.map((tipo) => (
                    <button
                        key={tipo.id}
                        type="button"
                        onClick={() => onSelect(tipo.id)}
                        style={{ "--cor": tipo.cor } as CSSProperties}
                        className="flex flex-col rounded-2xl border-l-[5px] border-[color:var(--cor)] bg-surface pb-7 pl-7 pr-7 pt-8 text-left transition-colors hover:bg-[#1e242e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cor)]"
                    >
                        <span className="text-[color:var(--cor)]">{tipo.icone}</span>

                        <span className="mt-8 font-serif text-[30px] leading-9 text-foreground">
                            {tipo.titulo}
                        </span>

                        <span className="mt-3 text-[14px] leading-6 text-muted">
                            {tipo.descricao}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}