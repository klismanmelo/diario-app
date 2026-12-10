/**
 * Erros do módulo de IA com um código e uma mensagem pronta para mostrar na
 * interface. As camadas de cima só repassam `mensagem`.
 */
export type CodigoErroIA =
    | "configuracao" // provedor ou modelo não configurado
    | "indisponivel" // serviço desligado ou inacessível
    | "modelo_ausente" // modelo não baixado
    | "tempo_esgotado"
    | "limite" // limite de uso ou fila cheia
    | "resposta_invalida" // o modelo não respondeu no formato pedido
    | "fontes"; // não foi possível achar fontes verificáveis

export class ErroIA extends Error {
    readonly codigo: CodigoErroIA;

    constructor(codigo: CodigoErroIA, mensagem: string, options?: { cause?: unknown }) {
        super(mensagem, options);
        this.name = "ErroIA";
        this.codigo = codigo;
    }
}

export function ehErroIA(e: unknown): e is ErroIA {
    return e instanceof ErroIA;
}

/** True quando o erro veio de um AbortSignal.timeout. */
export function ehTempoEsgotado(e: unknown): boolean {
    return e instanceof DOMException
        ? e.name === "TimeoutError" || e.name === "AbortError"
        : e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
}
