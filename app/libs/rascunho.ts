"use client";

import { gravarStorage, lerStorage } from "./local-store";
import type { TipoId } from "../components/tipos";

/** Rascunho do editor, guardado só neste navegador até a anotação ser salva. */
export type Rascunho = {
    titulo: string;
    conteudo: string;
    atualizadoEm: number;
};

const PREFIXO = "marginalia:rascunho:";

export function chaveNova(tipoId: TipoId) {
    return `${PREFIXO}novo:${tipoId}`;
}

export function chaveNota(id: string) {
    return `${PREFIXO}nota:${id}`;
}

export function lerRascunho(chave: string): Rascunho | null {
    const bruto = lerStorage(chave);
    if (!bruto) return null;
    try {
        const r = JSON.parse(bruto) as Partial<Rascunho>;
        if (typeof r.titulo !== "string" || typeof r.conteudo !== "string") return null;
        return { titulo: r.titulo, conteudo: r.conteudo, atualizadoEm: r.atualizadoEm ?? 0 };
    } catch {
        return null;
    }
}

export function gravarRascunho(chave: string, titulo: string, conteudo: string) {
    if (!titulo.trim() && !conteudo.trim()) {
        gravarStorage(chave, null);
        return;
    }
    const r: Rascunho = { titulo, conteudo, atualizadoEm: Date.now() };
    gravarStorage(chave, JSON.stringify(r));
}

export function apagarRascunho(chave: string) {
    gravarStorage(chave, null);
}
