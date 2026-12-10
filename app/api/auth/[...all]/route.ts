import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/app/libs/auth";

/**
 * Rotas do Better Auth: /api/auth/sign-up/email, /api/auth/sign-in/email,
 * /api/auth/sign-out, /api/auth/get-session...
 */
export async function GET(request: Request) {
    return toNextJsHandler(getAuth()).GET(request);
}

export async function POST(request: Request) {
    return toNextJsHandler(getAuth()).POST(request);
}
