import { ErroIA } from "./erros";

/** JSON Schema (subconjunto usado pelo `format` do Ollama e pelo tool use do Claude). */
export type EsquemaJSON = Record<string, unknown>;

export type MensagemJSON = {
    /** Instruções fixas (papel, regras). */
    sistema: string;
    /** O pedido em si. */
    usuario: string;
    esquema: EsquemaJSON;
    temperatura?: number;
};

/**
 * O que um provedor de LLM precisa saber fazer: receber um pedido e devolver o
 * texto JSON da resposta. Parse, validação e novas tentativas ficam em
 * `gerarJSON`, iguais para todos os provedores.
 */
export interface ProvedorLLM {
    readonly nome: string;
    readonly modelo: string;
    completarJSON(msg: MensagemJSON): Promise<string>;
}

/** Valida o objeto: devolve o valor tipado ou uma frase dizendo o que está errado. */
export type Validador<T> = (valor: unknown) => T | { erro: string };

export function ehFalha(v: unknown): v is { erro: string } {
    return typeof v === "object" && v !== null && "erro" in v && Object.keys(v).length === 1;
}

const TENTATIVAS_PADRAO = 3;

/**
 * Pede JSON ao modelo e valida. Se a resposta não for JSON ou não passar na
 * validação, pede de novo dizendo o que faltou, até `tentativas` vezes.
 */
export async function gerarJSON<T>(
    provedor: ProvedorLLM,
    msg: MensagemJSON,
    validar: Validador<T>,
    tentativas = TENTATIVAS_PADRAO,
): Promise<T> {
    let ultimoErro = "";
    for (let i = 0; i < tentativas; i++) {
        const usuario = ultimoErro
            ? `${msg.usuario}\n\nATENÇÃO: a resposta anterior foi recusada (${ultimoErro}). Responda de novo, só com o JSON pedido.`
            : msg.usuario;
        const texto = await provedor.completarJSON({ ...msg, usuario });

        let valor: unknown;
        try {
            valor = JSON.parse(texto);
        } catch {
            ultimoErro = "não era um JSON válido";
            continue;
        }
        const r = validar(valor);
        if (!ehFalha(r)) return r;
        ultimoErro = r.erro;
    }
    throw new ErroIA(
        "resposta_invalida",
        `O modelo ${provedor.modelo} não respondeu no formato esperado depois de ${tentativas} tentativas. Tente de novo.`,
    );
}

/* ---------- validação simples, sem dependências ---------- */

export function campoTexto(
    obj: Record<string, unknown>,
    nome: string,
    { min = 1, max = 5000 }: { min?: number; max?: number } = {},
): string | { erro: string } {
    const v = obj[nome];
    if (typeof v !== "string") return { erro: `o campo "${nome}" está faltando` };
    const t = limparTextoModelo(v);
    if (t.length < min) return { erro: `o campo "${nome}" está curto demais` };
    if (t.length > max) return { erro: `o campo "${nome}" está longo demais` };
    return t;
}

/**
 * Conserta vícios comuns de modelos pequenos: "\\n" literal no lugar de quebra
 * de linha, barras soltas antes da quebra, espaços no fim das linhas e
 * linhas em branco em excesso.
 */
export function limparTextoModelo(texto: string): string {
    return texto
        .replace(/\\r/g, "")
        .replace(/\\n/g, "\n")
        .replace(/\\+\s*\n/g, "\n")
        .replace(/\r/g, "")
        .split("\n")
        .map((l) => l.trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

export function ehObjeto(v: unknown): v is Record<string, unknown> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}
