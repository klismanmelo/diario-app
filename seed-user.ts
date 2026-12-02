import "dotenv/config";
import { db } from "./src/prisma/db";

async function main() {
    const user = await db.orm.public.User.create({
        email: "eu@diario.local",
        name: "Klisman Ferreira",
    });
    console.log("DEFAULT_USER_ID=" + user.id);
    await db.close();
}

main().catch((e) => { console.error(e); process.exit(1); });