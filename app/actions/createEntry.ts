"use server";

import { db } from "@/src/prisma/db";
import { revalidatePath } from "next/cache";
import type { TipoPensamento } from "../libs/tipos-pensamento";

type SalvarEntradaInput = {
    titulo: string;
    conteudo: string;
    tipo: TipoPensamento | null;
};

type AtualizarEntradaInput = {
    id: string;
    titulo: string;
    conteudo: string;
};

export type SalvarEntradaResult =
    | { ok: true; id: string }
    | { ok: false; error: string };

function revalidarListas() {
    revalidatePath("/bemvindo");
    revalidatePath("/anotacoes");
}

export async function salvarEntrada({
    titulo,
    conteudo,
    tipo,
}: SalvarEntradaInput): Promise<SalvarEntradaResult> {
    const title = titulo.trim();
    const content = conteudo.trim();

    if (!content) {
        return { ok: false, error: "Escreva algo antes de finalizar." };
    }

    const userId = process.env.DEFAULT_USER_ID;
    if (!userId) {
        return { ok: false, error: "DEFAULT_USER_ID não configurado no .env." };
    }

    try {
        const entry = await db.orm.public.Entry.create({
            ...(title ? { title } : {}),
            ...(tipo ? { tipo: tipo.toLowerCase() as never } : {}),
            content,
            userId,
        });

        revalidarListas();
        return { ok: true, id: entry.id };
    } catch (e) {
        console.error("Erro ao salvar entrada:", e);
        return { ok: false, error: "Não foi possível salvar. Tente novamente." };
    }
}

export async function atualizarEntrada({
    id,
    titulo,
    conteudo,
}: AtualizarEntradaInput): Promise<SalvarEntradaResult> {
    const title = titulo.trim();
    const content = conteudo.trim();

    if (!content) {
        return { ok: false, error: "Escreva algo antes de finalizar." };
    }

    const userId = process.env.DEFAULT_USER_ID;
    if (!userId) {
        return { ok: false, error: "DEFAULT_USER_ID não configurado no .env." };
    }

    try {
        const entry = await db.orm.public.Entry
            .where({ id, userId })
            .update({ title: title || null, content });

        if (!entry) {
            return { ok: false, error: "Anotação não encontrada." };
        }

        revalidarListas();
        return { ok: true, id: entry.id };
    } catch (e) {
        console.error("Erro ao atualizar entrada:", e);
        return { ok: false, error: "Não foi possível salvar. Tente novamente." };
    }
}
