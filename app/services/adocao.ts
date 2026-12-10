import { db } from "@/src/prisma/db";

/**
 * Passa as anotações e os exercícios de um usuário antigo, de antes do login,
 * para uma conta nova, e apaga o usuário antigo. Usado pelo script
 * `npm run auth:adotar`. Só aceita um usuário antigo que nunca fez login.
 */
export type ResultadoAdocao =
    | { ok: true; notas: number; exercicios: number }
    | { ok: false; error: string };

export async function adotarDados(antigoId: string, novoId: string): Promise<ResultadoAdocao> {
    if (antigoId === novoId) return { ok: false, error: "O usuário antigo já é essa conta." };

    const loginAntigo = await db.orm.public.Account.where({ userId: antigoId }).select("id").first();
    if (loginAntigo) {
        return { ok: false, error: "O usuário antigo tem login próprio: os dados dele não serão mexidos." };
    }

    return db.transaction(async (tx) => {
        const notas = await tx.orm.public.Entry
            .where({ userId: antigoId })
            .select("id")
            .updateAll({ userId: novoId });
        const exercicios = await tx.orm.public.WritingExercise
            .where({ userId: antigoId })
            .select("id")
            .updateAll({ userId: novoId });
        await tx.orm.public.User.where({ id: antigoId }).delete();
        return { ok: true as const, notas: notas.length, exercicios: exercicios.length };
    });
}
