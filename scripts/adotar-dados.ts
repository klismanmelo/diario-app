import "dotenv/config";
import { adotarDados } from "../app/services/adocao";
import { db } from "../src/prisma/db";

/**
 * Passa as anotações e os exercícios do usuário antigo (o do DEFAULT_USER_ID,
 * de antes do login) para a sua conta nova, e apaga o usuário antigo.
 *
 *   1. Com o app rodando, crie sua conta em /cadastro.
 *   2. npm run auth:adotar -- seu@email.com
 *
 * Pode rodar mais de uma vez: se não houver mais nada para passar, só avisa.
 */
const EMAIL_ANTIGO = process.env.SEED_USER_EMAIL ?? "eu@diario.local";

async function main() {
    const emailNovo = process.argv[2]?.trim().toLowerCase();
    if (!emailNovo) {
        throw new Error("Diga o email da conta nova: npm run auth:adotar -- seu@email.com");
    }

    const novo = await db.orm.public.User.where({ email: emailNovo }).select("id", "email").first();
    if (!novo) {
        throw new Error(`Nenhuma conta com o email ${emailNovo}. Crie a conta em /cadastro primeiro.`);
    }

    const antigo = process.env.DEFAULT_USER_ID
        ? await db.orm.public.User.where({ id: process.env.DEFAULT_USER_ID }).select("id", "email").first()
        : await db.orm.public.User.where({ email: EMAIL_ANTIGO }).select("id", "email").first();
    if (!antigo) {
        console.log("Não há usuário antigo: nada para passar.");
        return;
    }
    const r = await adotarDados(antigo.id, novo.id);
    if (!r.ok) throw new Error(r.error);
    const { notas, exercicios } = r;

    console.log(
        `Pronto: ${notas} anotações e ${exercicios} exercícios passaram de ${antigo.email} para ${novo.email}.`,
    );
    console.log("O usuário antigo foi apagado. Pode remover o DEFAULT_USER_ID do .env.");
}

main()
    .catch((e) => {
        console.error(e instanceof Error ? e.message : e);
        process.exitCode = 1;
    })
    .finally(() => db.close());
