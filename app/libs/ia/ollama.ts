import { ErroIA, ehTempoEsgotado } from "./erros";
import type { MensagemJSON, ProvedorLLM } from "./provedor";

type OpcoesOllama = { url: string; modelo: string; timeoutMs: number; pensar?: boolean };

/**
 * Provedor local com o Ollama (https://ollama.com). Usa /api/chat com
 * `format` = JSON Schema, que obriga o modelo a responder naquele formato.
 */
export class ProvedorOllama implements ProvedorLLM {
    readonly nome = "ollama";
    readonly modelo: string;
    private readonly url: string;
    private readonly timeoutMs: number;
    private readonly pensar?: boolean;

    constructor({ url, modelo, timeoutMs, pensar }: OpcoesOllama) {
        this.url = url;
        this.modelo = modelo;
        this.timeoutMs = timeoutMs;
        this.pensar = pensar;
    }

    async completarJSON({ sistema, usuario, esquema, temperatura = 0.7 }: MensagemJSON): Promise<string> {
        let res: Response;
        try {
            res = await fetch(`${this.url}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: AbortSignal.timeout(this.timeoutMs),
                body: JSON.stringify({
                    model: this.modelo,
                    stream: false,
                    format: esquema,
                    // Só envia quando configurado: modelos sem "thinking" recusam o campo.
                    ...(this.pensar !== undefined ? { think: this.pensar } : {}),
                    options: { temperature: temperatura },
                    messages: [
                        { role: "system", content: sistema },
                        { role: "user", content: usuario },
                    ],
                }),
            });
        } catch (e) {
            if (ehTempoEsgotado(e)) {
                throw new ErroIA(
                    "tempo_esgotado",
                    `O modelo demorou mais de ${Math.round(this.timeoutMs / 1000)} s para responder. Tente de novo ou aumente LLM_TIMEOUT_MS no .env.`,
                    { cause: e },
                );
            }
            throw new ErroIA(
                "indisponivel",
                `Não consegui falar com o Ollama em ${this.url}. Confira se ele está aberto (ollama serve).`,
                { cause: e },
            );
        }

        if (!res.ok) {
            const corpo = await res.text().catch(() => "");
            if (res.status === 404 || /not found/i.test(corpo)) {
                throw new ErroIA(
                    "modelo_ausente",
                    `O modelo "${this.modelo}" não está no Ollama. Baixe com: ollama pull ${this.modelo}`,
                );
            }
            if (res.status === 429 || res.status === 503) {
                throw new ErroIA("limite", "O Ollama está ocupado no momento. Espere um pouco e tente de novo.");
            }
            throw new ErroIA("indisponivel", `O Ollama respondeu com erro ${res.status}. ${corpo.slice(0, 200)}`);
        }

        const dados = (await res.json().catch(() => null)) as { message?: { content?: unknown } } | null;
        const conteudo = dados?.message?.content;
        if (typeof conteudo !== "string") {
            throw new ErroIA("resposta_invalida", "O Ollama devolveu uma resposta vazia.");
        }
        // Alguns modelos ainda devolvem o raciocínio dentro de <think>…</think>.
        return conteudo.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    }
}
