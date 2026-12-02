
"use server";

import { db } from "@/src/prisma/db";
import { revalidatePath } from "next/cache";
import { TipoPensamento } from "../libs/tipos-pensamento";

type SalvarEntradaInput = {
    titulo: string;
    conteudo: string;
    tipo: TipoPensamento | null;
};

type SalvarEntradaResult =
    | { ok: true; id: string }
    | { ok: false; error: string };

export async function salvarEntrada({
    titulo,
    conteudo,
    tipo
}: SalvarEntradaInput): Promise<SalvarEntradaResult> {

    const title = titulo.trim();
    const content = conteudo.trim();
    const entryType = tipo || null;

    if (!content) {
        return {
            ok: false,
            error: "Escreva algo antes de finalizar."
        };
    }

    const userId = process.env.DEFAULT_USER_ID;

    if (!userId) {
        return {
            ok: false,
            error: "DEFAULT_USER_ID não configurado no .env."
        };
    }

    try {
        const entry = await db.orm.public.Entry.create({
            ...(title ? { title } : {}),
            ...(tipo ? { tipo: tipo.toLowerCase() as never } : {}),
            content,
            userId,
        });

        revalidatePath("/");

        return {
            ok: true,
            id: entry.id
        };

    } catch (e) {
        console.error("Erro ao salvar entrada:", e);

        return {
            ok: false,
            error: "Não foi possível salvar. Tente novamente."
        };
    }
}
