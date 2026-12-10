import { lerConfigIA, type ConfigIA } from "./config";
import { ErroIA } from "./erros";
import { ProvedorOllama } from "./ollama";
import type { ProvedorLLM } from "./provedor";

export { ErroIA, ehErroIA } from "./erros";
export { gerarJSON, type ProvedorLLM } from "./provedor";
export { lerConfigIA, type ConfigIA } from "./config";

/** Cria o provedor escolhido no .env (LLM_PROVIDER). */
export function criarProvedor(config: ConfigIA = lerConfigIA()): ProvedorLLM {
    switch (config.provedor) {
        case "ollama":
            return new ProvedorOllama({
                url: config.ollamaUrl,
                modelo: config.modelo,
                timeoutMs: config.timeoutMs,
                pensar: config.pensar,
            });
        default:
            throw new ErroIA(
                "configuracao",
                `Provedor de IA desconhecido: "${String(config.provedor)}". Use LLM_PROVIDER=ollama no .env.`,
            );
    }
}
