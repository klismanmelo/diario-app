import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { Pool } from "pg";
import { databaseUrl } from "@/src/prisma/db";

/**
 * Autenticação com Better Auth: email e senha, sessão em cookie httpOnly.
 *
 * O adaptador de Prisma do Better Auth ainda não suporta o Prisma 8, então ele
 * fala direto com o Postgres por um Pool do `pg`. As tabelas (User, Session,
 * Account, Verification) são do contrato do Prisma e criadas pelas migrações
 * dele: não rode `npx auth migrate`.
 *
 * Criado só no primeiro uso, como o `db`: o `next build` roda sem banco.
 */
function criarAuth() {
    return betterAuth({
        appName: "Marginália",
        database: new Pool({ connectionString: databaseUrl(), max: 5 }),

        // Nomes das tabelas no contrato do Prisma (o padrão dele é minúsculo).
        user: { modelName: "User" },
        session: { modelName: "Session" },
        account: { modelName: "Account" },
        verification: { modelName: "Verification" },

        emailAndPassword: {
            enabled: true,
            // Cadastro aberto por enquanto. Quem se cadastra já entra logado.
            autoSignIn: true,
            minPasswordLength: 8,
            maxPasswordLength: 128,
        },

        // Limite de tentativas. O padrão do Better Auth só liga em produção.
        rateLimit: {
            enabled: true,
            window: 60,
            max: 100,
            customRules: {
                "/sign-in/email": { window: 60, max: 5 },
                "/sign-up/email": { window: 60, max: 5 },
            },
        },

        // Precisa ser o último plugin: grava o cookie quando o login acontece
        // numa server action.
        plugins: [nextCookies()],
    });
}

export type Auth = ReturnType<typeof criarAuth>;

let instancia: Auth | undefined;

export function getAuth(): Auth {
    instancia ??= criarAuth();
    return instancia;
}
