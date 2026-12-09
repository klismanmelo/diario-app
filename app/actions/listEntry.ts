"use server";

import { db } from "@/src/prisma/db";
import type { TipoId } from "@/app/components/tipos";

export type Stats = {
    registros: number;
    dias: number;
    palavras: number;
};

export type NotaResumo = {
    id: string;
    tipoId: TipoId | null;
    data: string;
    titulo: string;
    trecho: string;
};

/** Mantido por compatibilidade: a última nota tem o mesmo formato de um item da lista. */
export type LastNote = NotaResumo;

export type NotaCompleta = {
    id: string;
    tipoId: TipoId | null;
    titulo: string;
    conteudo: string;
    data: string;
};

export type Resumo = {
    stats: Stats;
    lastNote: LastNote | null;
};

type EntryRow = {
    id: string;
    title: string | null;
    content: string;
    tipo: string | null;
    createdAt: Date | string;
    updatedAt: Date | string;
};

const TZ = "America/Sao_Paulo";

const TIPO_IDS: readonly TipoId[] = [
    "introspeccao",
    "ideias",
    "leituras",
    "criatividade",
];

const formatDia = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TZ,
});

// "2026-11-30" (en-CA gera esse formato), usado para contar dias distintos
const chaveDia = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });

function paraTipoId(tipo: string | null): TipoId | null {
    const valor = tipo?.toLowerCase() ?? "";
    return (TIPO_IDS as readonly string[]).includes(valor) ? (valor as TipoId) : null;
}

function contarPalavras(texto: string) {
    const t = texto.trim();
    return t ? t.split(/\s+/).length : 0;
}

function criarTrecho(texto: string, max = 200) {
    const limpo = texto.replace(/\s+/g, " ").trim();
    return limpo.length > max ? limpo.slice(0, max).trimEnd() + "…" : limpo;
}

function paraResumo(e: EntryRow): NotaResumo {
    return {
        id: e.id,
        tipoId: paraTipoId(e.tipo),
        data: formatDia.format(new Date(e.createdAt)),
        titulo: e.title?.trim() || "Sem título",
        trecho: criarTrecho(e.content),
    };
}

/** Todas as entradas da pessoa, da mais recente (última edição) para a mais antiga. */
async function buscarEntradas(userId: string): Promise<EntryRow[]> {
    const rows = await db.orm.public.Entry
        .where({ userId })
        .select("id", "title", "content", "tipo", "createdAt", "updatedAt")
        .orderBy((e) => e.updatedAt.desc())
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

        return {
            stats: { registros: entries.length, dias: dias.size, palavras },
            lastNote: paraResumo(entries[0]),
        };
    } catch (e) {
        console.error("Erro ao listar entradas:", e);
        return resumoVazio;
    }
}

export async function listarEntradas(): Promise<NotaResumo[]> {
    const userId = process.env.DEFAULT_USER_ID;
    if (!userId) return [];

    try {
        const entries = await buscarEntradas(userId);
        return entries.map(paraResumo);
    } catch (e) {
        console.error("Erro ao listar entradas:", e);
        return [];
    }
}

export async function obterEntrada(id: string): Promise<NotaCompleta | null> {
    const userId = process.env.DEFAULT_USER_ID;
    if (!userId || !id) return null;

    try {
        const row = (await db.orm.public.Entry
            .where({ id, userId })
            .select("id", "title", "content", "tipo", "createdAt", "updatedAt")
            .first()) as EntryRow | null;
        if (!row) return null;

        return {
            id: row.id,
            tipoId: paraTipoId(row.tipo),
            titulo: row.title ?? "",
            conteudo: row.content,
            data: formatDia.format(new Date(row.createdAt)),
        };
    } catch (e) {
        console.error("Erro ao buscar entrada:", e);
        return null;
    }
}
