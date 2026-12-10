"use client";

import { useSyncExternalStore } from "react";

/** As 4 cores das categorias da tela /pagina (definidas no globals.css). */
export const CORES_DESTAQUE = [
    "var(--cat-introspeccao)",
    "var(--cat-ideias)",
    "var(--cat-leituras)",
    "var(--cat-criatividade)",
] as const;

const COR_SERVIDOR = "var(--accent)";

// Sorteio guardado por página: a sidebar e a barra do celular leem a mesma cor,
// e ela só muda quando a página muda.
let atual: { pagina: string; cor: string } | null = null;

function sortear(anterior: string | undefined) {
    const opcoes = CORES_DESTAQUE.filter((c) => c !== anterior);
    return opcoes[Math.floor(Math.random() * opcoes.length)];
}

function corDaPagina(pagina: string) {
    if (atual?.pagina !== pagina) {
        atual = { pagina, cor: sortear(atual?.cor) };
    }
    return atual.cor;
}

const nadaParaAssinar = () => () => {};

/**
 * Cor de destaque do item ativo da navegação, sorteada entre as cores das
 * categorias a cada troca de página. Sorteia só no navegador: no servidor (e na
 * hidratação) usa --accent, sem erro de hidratação.
 */
export function useCorDestaque(pagina: string) {
    return useSyncExternalStore(
        nadaParaAssinar,
        () => corDaPagina(pagina),
        () => COR_SERVIDOR,
    );
}
