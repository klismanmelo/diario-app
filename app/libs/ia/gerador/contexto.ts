import { CATEGORIAS, type Categoria } from "../../laboratorio";
import type { ExercicioAnterior } from "./tipos";

/** Etapa 1: o que já foi feito, por categoria, e os temas recentes. */
export type Contexto = {
    total: number;
    contagem: Record<Categoria, number>;
    /** Temas dos exercícios mais recentes, do mais novo ao mais antigo. */
    temasRecentes: string[];
};

const RECENTES = 12;

export function montarContexto(anteriores: ExercicioAnterior[]): Contexto {
    const contagem = Object.fromEntries(
        Object.keys(CATEGORIAS).map((c) => [c, 0]),
    ) as Record<Categoria, number>;
    for (const e of anteriores) {
        if (e.categoria in contagem) contagem[e.categoria]++;
    }
    const temasRecentes = [...anteriores]
        .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
        .slice(0, RECENTES)
        .flatMap((e) => [e.tema, e.titulo])
        .filter(Boolean);
    return { total: anteriores.length, contagem, temasRecentes };
}

/** Minúsculas, sem acentos e sem pontuação, para comparar temas. */
export function normalizar(t: string): string {
    return t
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9 ]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/** True se o tema é igual a um recente, ou um contém o outro. */
export function repeteTema(tema: string, recentes: string[]): boolean {
    const n = normalizar(tema);
    if (!n) return false;
    return recentes.some((r) => {
        const m = normalizar(r);
        return m.length > 3 && (m === n || m.includes(n) || n.includes(m));
    });
}
