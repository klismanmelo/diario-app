import { db } from "@/src/prisma/db";
import type { TipoId } from "@/app/components/tipos";
import type { TipoPensamento } from "@/app/libs/tipos-pensamento";

/**
 * Anotações do diário. Toda função recebe o id da pessoa logada e só enxerga
 * as anotações dela. Quem chama (rota da API ou página) confere a sessão antes.
 */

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

export async function obterResumo(userId: string): Promise<Resumo> {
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

export async function listarEntradas(userId: string): Promise<NotaResumo[]> {
    try {
        const entries = await buscarEntradas(userId);
        return entries.map(paraResumo);
    } catch (e) {
        console.error("Erro ao listar entradas:", e);
        return [];
    }
}

export async function obterEntrada(
    userId: string,
    id: string,
): Promise<NotaCompleta | null> {
    if (!id) return null;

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

/* ------------------------------------------------------------------ */
/* Escrita                                                             */
/* ------------------------------------------------------------------ */

export type SalvarEntradaInput = {
    titulo: string;
    conteudo: string;
    tipo: TipoPensamento | null;
};

export type AtualizarEntradaInput = {
    titulo: string;
    conteudo: string;
};

export type SalvarEntradaResult =
    | { ok: true; id: string }
    | { ok: false; error: string };

export async function salvarEntrada(
    userId: string,
    { titulo, conteudo, tipo }: SalvarEntradaInput,
): Promise<SalvarEntradaResult> {
    const title = titulo.trim();
    const content = conteudo.trim();

    if (!content) {
        return { ok: false, error: "Escreva algo antes de finalizar." };
    }

    try {
        const entry = await db.orm.public.Entry.create({
            ...(title ? { title } : {}),
            ...(tipo ? { tipo: tipo.toLowerCase() as never } : {}),
            content,
            userId,
        });

        return { ok: true, id: entry.id };
    } catch (e) {
        console.error("Erro ao salvar entrada:", e);
        return { ok: false, error: "Não foi possível salvar. Tente novamente." };
    }
}

export async function atualizarEntrada(
    userId: string,
    id: string,
    { titulo, conteudo }: AtualizarEntradaInput,
): Promise<SalvarEntradaResult> {
    const title = titulo.trim();
    const content = conteudo.trim();

    if (!content) {
        return { ok: false, error: "Escreva algo antes de finalizar." };
    }

    try {
        const entry = await db.orm.public.Entry
            .where({ id, userId })
            .update({ title: title || null, content });

        if (!entry) {
            return { ok: false, error: "Anotação não encontrada." };
        }

        return { ok: true, id: entry.id };
    } catch (e) {
        console.error("Erro ao atualizar entrada:", e);
        return { ok: false, error: "Não foi possível salvar. Tente novamente." };
    }
}
