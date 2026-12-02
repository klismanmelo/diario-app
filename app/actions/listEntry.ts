"use server";

import { db } from "@/src/prisma/db";

export type Stats = {
    registros: number;
    dias: number;
    palavras: number;
};

export type LastNote = {
    id: string;
    tipo: string | null;
    data: string;
    titulo: string;
    trecho: string;
};

export type Resumo = {
    stats: Stats;
    lastNote: LastNote | null;
};

type EntryRow = {
    id: string;
    title: string | null;
    content: string;
    createdAt: Date | string;
    updatedAt: Date | string;
};

const TZ = "America/Sao_Paulo";

const formatDia = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TZ,
});

// "2026-11-30" (en-CA gera esse formato), usado para contar dias distintos
const chaveDia = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });

function contarPalavras(texto: string) {
    const t = texto.trim();
    return t ? t.split(/\s+/).length : 0;
}

function criarTrecho(texto: string, max = 200) {
    const limpo = texto.replace(/\s+/g, " ").trim();
    return limpo.length > max ? limpo.slice(0, max).trimEnd() + "…" : limpo;
}

async function buscarEntradas(userId: string): Promise<EntryRow[]> {
    const rows = await db.orm.public.Entry
        .where({ userId })
        .select("id", "title", "content", "createdAt", "updatedAt")
        .all();
    return rows as EntryRow[];
}

const resumoVazio: Resumo = {
    stats: { registros: 0, dias: 0, palavras: 0 },
    lastNote: null,
};

export async function obterResumo(): Promise<Resumo> {
    const userId = process.env.DEFAULT_USER_ID;
    if (!userId) return resumoVazio;

    try {
        const entries = await buscarEntradas(userId);
        if (entries.length === 0) return resumoVazio;

        const dias = new Set(
            entries.map((e) => chaveDia.format(new Date(e.createdAt))),
        );

        const palavras = entries.reduce(
            (total, e) =>
                total + contarPalavras(e.title ?? "") + contarPalavras(e.content),
            0,
        );

        const ultima = [...entries].sort(
            (a, b) =>
                new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )[0];

        return {
            stats: { registros: entries.length, dias: dias.size, palavras },
            lastNote: {
                id: ultima.id,
                tipo: null, // Entry ainda não tem campo "tipo" (veja observações)
                data: formatDia.format(new Date(ultima.createdAt)),
                titulo: ultima.title?.trim() || "Sem título",
                trecho: criarTrecho(ultima.content),
            },
        };
    } catch (e) {
        console.error("Erro ao listar entradas:", e);
        return resumoVazio;
    }
}