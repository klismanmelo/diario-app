import { NextResponse } from "next/server";
import { z } from "zod";
import { usuarioDaRequisicao, type Usuario } from "./sessao";

/**
 * Peças comuns das rotas em app/api. Toda resposta tem o mesmo formato:
 * `{ ok: true, ... }` ou `{ ok: false, error }`, com o status HTTP certo.
 */

export function erro(status: number, mensagem: string) {
    return NextResponse.json({ ok: false, error: mensagem }, { status });
}

/** Devolve um resultado de serviço; `ok: false` vira 400 (ou o status dado). */
export function resultado<T extends { ok: boolean }>(r: T, statusErro = 400) {
    return NextResponse.json(r, { status: r.ok ? 200 : statusErro });
}

/**
 * Envolve uma rota que exige login. Sem sessão, responde 401 sem chamar a
 * rota. Erros inesperados viram 500 com uma mensagem genérica.
 */
export function comUsuario<C>(
    rota: (request: Request, usuario: Usuario, contexto: C) => Promise<Response>,
) {
    return async (request: Request, contexto: C): Promise<Response> => {
        const usuario = await usuarioDaRequisicao(request);
        if (!usuario) return erro(401, "Entre na sua conta para continuar.");
        try {
            return await rota(request, usuario, contexto);
        } catch (e) {
            console.error(`[api] ${request.method} ${new URL(request.url).pathname}:`, e);
            return erro(500, "Algo deu errado. Tente novamente.");
        }
    };
}

/** Lê e valida o corpo JSON. Devolve os dados ou uma resposta 400 pronta. */
export async function lerCorpo<T extends z.ZodType>(
    request: Request,
    schema: T,
): Promise<{ dados: z.infer<T> } | { resposta: Response }> {
    let json: unknown;
    try {
        json = await request.json();
    } catch {
        return { resposta: erro(400, "O corpo da requisição não é um JSON válido.") };
    }
    const r = schema.safeParse(json);
    if (!r.success) {
        const campo = r.error.issues[0]?.path.join(".") || "corpo";
        return { resposta: erro(400, `Dados inválidos em "${campo}".`) };
    }
    return { dados: r.data };
}
