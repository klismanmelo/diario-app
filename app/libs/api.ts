"use client";

import type { Categoria, Nivel } from "./laboratorio";
import type { TipoPensamento } from "./tipos-pensamento";
import type { SalvarEntradaResult } from "@/app/services/anotacoes";
import type {
    NovoExercicioInput,
    Resultado,
    SalvoResultado,
} from "@/app/services/laboratorio";

/**
 * Cliente da API do app (app/api), usado pelos componentes do navegador.
 * Devolve sempre `{ ok: true, ... }` ou `{ ok: false, error }`, como os
 * serviços, e nunca lança erro: falha de rede também vira `ok: false`.
 */
async function chamar<T extends { ok: boolean }>(
    metodo: "POST" | "PUT" | "PATCH",
    caminho: string,
    corpo: unknown,
): Promise<T | { ok: false; error: string }> {
    let resposta: Response;
    try {
        resposta = await fetch(caminho, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(corpo),
        });
    } catch {
        return { ok: false, error: "Sem conexão com o servidor. Tente novamente." };
    }

    if (resposta.status === 401) {
        // A sessão expirou: volta para o login e depois para esta página. Navegação
        // completa de propósito: este helper não é um componente e não tem router.
        const volta = encodeURIComponent(window.location.pathname + window.location.search);
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/entrar?volta=${volta}`);
        return { ok: false, error: "Sua sessão expirou. Entre de novo." };
    }

    try {
        return (await resposta.json()) as T;
    } catch {
        return { ok: false, error: "Resposta inesperada do servidor. Tente novamente." };
    }
}

export const api = {
    anotacoes: {
        criar: (dados: { titulo: string; conteudo: string; tipo: TipoPensamento | null }) =>
            chamar<SalvarEntradaResult>("POST", "/api/anotacoes", dados),

        editar: (id: string, dados: { titulo: string; conteudo: string }) =>
            chamar<SalvarEntradaResult>("PATCH", `/api/anotacoes/${encodeURIComponent(id)}`, dados),
    },

    laboratorio: {
        criar: (dados: NovoExercicioInput) =>
            chamar<Resultado>("POST", "/api/laboratorio", dados),

        gerar: (categoria?: Categoria, nivel?: Nivel) =>
            chamar<Resultado>("POST", "/api/laboratorio/gerar", { categoria, nivel }),

        salvarRascunho: (exercicioId: string, conteudo: string, segundos?: number) =>
            chamar<SalvoResultado>(
                "PUT",
                `/api/laboratorio/${encodeURIComponent(exercicioId)}/resposta`,
                { conteudo, segundos },
            ),

        finalizar: (exercicioId: string, conteudo: string, segundos?: number) =>
            chamar<SalvoResultado>(
                "PUT",
                `/api/laboratorio/${encodeURIComponent(exercicioId)}/resposta`,
                { conteudo, segundos, finalizar: true },
            ),
    },
};
