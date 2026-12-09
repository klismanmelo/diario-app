import "dotenv/config";
import { db } from "./src/prisma/db";

/**
 * Cria (ou reaproveita) a pessoa dona do diário e imprime o DEFAULT_USER_ID.
 * Pode rodar quantas vezes quiser: se o email já existe, só devolve o id.
 *
 *   npx tsx seed-user.ts
 */
const EMAIL = process.env.SEED_USER_EMAIL ?? "eu@diario.local";
const NAME = process.env.SEED_USER_NAME ?? "Klisman Ferreira";

async function main() {
    const existente = await db.orm.public.User.where({ email: EMAIL }).first();
    const user =
        existente ?? (await db.orm.public.User.create({ email: EMAIL, name: NAME }));

    console.log(existente ? "Usuário já existia." : "Usuário criado.");
    console.log("DEFAULT_USER_ID=" + user.id);
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => db.close());
