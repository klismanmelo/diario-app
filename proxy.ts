import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Checagem rápida antes de cada página: sem o cookie de sessão, manda para o
 * login (e quem já está logado não precisa ver /entrar nem /cadastro).
 *
 * Isto só olha se o cookie existe, não se ele é válido. A checagem de verdade
 * fica em cada página (exigirUsuario) e em cada rota da API (comUsuario).
 */
const PAGINAS_PUBLICAS = ["/entrar", "/cadastro"];

export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const temSessao = Boolean(getSessionCookie(request));
    const publica = PAGINAS_PUBLICAS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

    if (!temSessao && !publica) {
        const url = new URL("/entrar", request.url);
        if (pathname !== "/" && pathname !== "/bemvindo") {
            url.searchParams.set("volta", pathname + search);
        }
        return NextResponse.redirect(url);
    }

    if (temSessao && publica) {
        return NextResponse.redirect(new URL("/bemvindo", request.url));
    }

    return NextResponse.next();
}

export const config = {
    // Tudo, menos a API (que responde 401 sozinha), arquivos do Next e estáticos.
    matcher: ["/((?!api/|_next/|favicon\\.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt)$).*)"],
};
