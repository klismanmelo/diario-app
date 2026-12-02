import { db } from "./src/prisma/db.js";

async function main() {
    const user = await db.orm.public.User.create({
        email: "teste@example.com",
        name: "Teste",
    });

    const entry = await db.orm.public.Entry.create({
        content: "Primeira entrada",
        userId: user.id,
    });

    console.log(user, entry);
    await db.close();
}

main().catch((e) => { console.error(e); process.exit(1); });