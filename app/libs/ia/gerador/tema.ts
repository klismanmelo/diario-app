import { CATEGORIAS, NIVEIS, ehCategoria, type Categoria, type Nivel } from "../../laboratorio";
import type { ConfigIA } from "../config";
import { campoTexto, ehObjeto, gerarJSON, type EsquemaJSON, type ProvedorLLM } from "../provedor";
import type { Contexto } from "./contexto";
import type { ModoTema, TemaEscolhido } from "./tipos";

export type Aleatorio = () => number;

const TODAS = Object.keys(CATEGORIAS) as Categoria[];
const NIVEIS_LISTA = Object.keys(NIVEIS) as Nivel[];

/** Sorteia o modo pelos pesos do .env (40/30/30 por padrão). */
export function sortearModo(dist: ConfigIA["distribuicao"], aleatorio: Aleatorio = Math.random): ModoTema {
    const total = dist.familiar + dist.perspectiva + dist.descoberta;
    const x = aleatorio() * total;
    if (x < dist.familiar) return "familiar";
    if (x < dist.familiar + dist.perspectiva) return "perspectiva";
    return "descoberta";
}

function sortear<T>(lista: T[], aleatorio: Aleatorio): T {
    return lista[Math.min(Math.floor(aleatorio() * lista.length), lista.length - 1)];
}

/**
 * Escolhe a categoria pelo modo. Sem perfil intelectual (Fase 3), "familiar"
 * puxa as categorias mais feitas, "perspectiva" qualquer uma já feita e
 * "descoberta" as menos feitas. Sem histórico, sorteia entre todas.
 */
export function escolherCategoria(modo: ModoTema, ctx: Contexto, aleatorio: Aleatorio = Math.random): Categoria {
    const usadas = TODAS.filter((c) => ctx.contagem[c] > 0);
    if (usadas.length === 0) return sortear(TODAS, aleatorio);

    if (modo === "descoberta") {
        const menor = Math.min(...TODAS.map((c) => ctx.contagem[c]));
        return sortear(TODAS.filter((c) => ctx.contagem[c] === menor), aleatorio);
    }
    if (modo === "perspectiva") return sortear(usadas, aleatorio);

    // familiar: sorteio ponderado pela quantidade de exercícios
    const total = usadas.reduce((s, c) => s + ctx.contagem[c], 0);
    let x = aleatorio() * total;
    for (const c of usadas) {
        x -= ctx.contagem[c];
        if (x < 0) return c;
    }
    return usadas[usadas.length - 1];
}

export function escolherNivel(nivel: Nivel | undefined, aleatorio: Aleatorio = Math.random): Nivel {
    return nivel ?? sortear(NIVEIS_LISTA, aleatorio);
}

export const DESCRICAO_NIVEL: Record<Nivel, string> = {
    exploracao: "acessível e introdutório, sem exigir conhecimento prévio aprofundado",
    aprofundamento: "exige relacionar conceitos, comparar perspectivas e construir argumentos mais elaborados",
    desafio: "complexo ou abstrato, fora do repertório mais comum",
};

const DESCRICAO_MODO: Record<ModoTema, string> = {
    familiar: "um assunto central e conhecido desta categoria",
    perspectiva: "um ângulo novo e menos óbvio dentro desta categoria, diferente dos temas recentes",
    descoberta: "um assunto pouco comum, que desperte curiosidade em quem nunca o estudou",
};

const ESQUEMA: EsquemaJSON = {
    type: "object",
    properties: {
        assunto: { type: "string" },
        tema: { type: "string" },
        termos_busca: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 2 },
    },
    required: ["assunto", "tema", "termos_busca"],
};

/** Etapa 2: o modelo escolhe o assunto e dois termos para buscar referências. */
export async function escolherTema(
    provedor: ProvedorLLM,
    { modo, categoria, nivel, ctx, evitar }: {
        modo: ModoTema;
        categoria: Categoria;
        nivel: Nivel;
        ctx: Contexto;
        /** Temas já tentados nesta geração. */
        evitar: string[];
    },
): Promise<TemaEscolhido> {
    if (!ehCategoria(categoria)) throw new Error("categoria inválida");
    const proibidos = [...ctx.temasRecentes, ...evitar];

    const sistema = [
        "Você ajuda a montar exercícios de escrita reflexiva em português do Brasil.",
        "Responda sempre em português do Brasil, só com o JSON pedido.",
    ].join(" ");

    const usuario = [
        `Categoria: ${CATEGORIAS[categoria]}.`,
        `Nível: ${NIVEIS[nivel]} (${DESCRICAO_NIVEL[nivel]}).`,
        `Escolha ${DESCRICAO_MODO[modo]}.`,
        `O assunto precisa pertencer claramente à área de ${CATEGORIAS[categoria]}; não fuja para outra área.`,
        proibidos.length ? `Não repita nem chegue perto destes temas: ${proibidos.map((t) => `"${t}"`).join(", ")}.` : "",
        "",
        "Devolva:",
        '- "assunto": o assunto em 1 a 4 palavras (ex.: "Estoicismo", "Memória coletiva").',
        '- "tema": uma frase curta que recorta o assunto para a reflexão.',
        '- "termos_busca": dois nomes de verbetes que existem na Wikipédia em português, com ângulos diferentes sobre o assunto (ex.: um conceito e um autor, ou um fenômeno e um caso histórico). Cada um com 1 a 4 palavras, sem frases.',
    ].join("\n");

    const r = await gerarJSON<{ assunto: string; tema: string; termos: [string, string] }>(provedor, { sistema, usuario, esquema: ESQUEMA, temperatura: 0.9 }, (v) => {
        if (!ehObjeto(v)) return { erro: "a resposta não é um objeto" };
        const assunto = campoTexto(v, "assunto", { min: 2, max: 80 });
        if (typeof assunto !== "string") return assunto;
        const tema = campoTexto(v, "tema", { min: 5, max: 200 });
        if (typeof tema !== "string") return tema;
        const termos = Array.isArray(v.termos_busca)
            ? v.termos_busca.filter((t): t is string => typeof t === "string").map((t) => t.trim()).filter(Boolean)
            : [];
        if (termos.length < 2) return { erro: '"termos_busca" precisa ter dois termos' };
        if (termos.some((t) => t.length > 60)) return { erro: "os termos de busca devem ser curtos" };
        return { assunto, tema, termos: [termos[0], termos[1]] as [string, string] };
    });

    return { modo, categoria, nivel, assunto: r.assunto, tema: r.tema, termosBusca: r.termos };
}
