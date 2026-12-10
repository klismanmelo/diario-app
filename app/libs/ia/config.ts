/**
 * Configuração do módulo de IA, lida do .env. Trocar de provedor (por exemplo,
 * do Ollama para a API do Claude) é só mudar LLM_PROVIDER e LLM_MODEL.
 */

export type NomeProvedor = "ollama";

export type ConfigIA = {
    provedor: NomeProvedor;
    modelo: string;
    ollamaUrl: string;
    /** Tempo máximo de cada chamada ao modelo. */
    timeoutMs: number;
    /**
     * Raciocínio ("thinking") de modelos como o qwen3. undefined = não enviar
     * (modelos sem esse recurso, como o llama3.2).
     */
    pensar?: boolean;
    /** Pesos de familiar / nova perspectiva / descoberta. */
    distribuicao: { familiar: number; perspectiva: number; descoberta: number };
};

const PADRAO = {
    provedor: "ollama" as NomeProvedor,
    modelo: "llama3.2:latest",
    ollamaUrl: "http://localhost:11434",
    timeoutMs: 120_000,
    distribuicao: { familiar: 40, perspectiva: 30, descoberta: 30 },
};

/** "40,30,30" → pesos. Valores inválidos voltam ao padrão. */
export function lerDistribuicao(valor: string | undefined): ConfigIA["distribuicao"] {
    if (!valor) return PADRAO.distribuicao;
    const partes = valor.split(",").map((p) => Number(p.trim()));
    if (partes.length !== 3 || partes.some((n) => !Number.isFinite(n) || n < 0)) {
        return PADRAO.distribuicao;
    }
    if (partes.reduce((a, b) => a + b, 0) <= 0) return PADRAO.distribuicao;
    const [familiar, perspectiva, descoberta] = partes;
    return { familiar, perspectiva, descoberta };
}

function lerBooleano(valor: string | undefined): boolean | undefined {
    const v = valor?.trim().toLowerCase();
    if (v === "true" || v === "1") return true;
    if (v === "false" || v === "0") return false;
    return undefined;
}

export function lerConfigIA(env: NodeJS.ProcessEnv = process.env): ConfigIA {
    const timeout = Number(env.LLM_TIMEOUT_MS);
    return {
        provedor: (env.LLM_PROVIDER?.trim() || PADRAO.provedor) as NomeProvedor,
        modelo: env.LLM_MODEL?.trim() || PADRAO.modelo,
        ollamaUrl: (env.OLLAMA_URL?.trim() || PADRAO.ollamaUrl).replace(/\/+$/, ""),
        timeoutMs: Number.isFinite(timeout) && timeout > 0 ? timeout : PADRAO.timeoutMs,
        pensar: lerBooleano(env.LLM_THINK),
        distribuicao: lerDistribuicao(env.LAB_DISTRIBUICAO),
    };
}
