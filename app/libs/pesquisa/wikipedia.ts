import { ErroIA, ehTempoEsgotado } from "../ia/erros";
import type { Fonte, Pesquisa } from "./tipos";

/**
 * Pesquisa na Wikipédia pela API pública do MediaWiki (gratuita, sem chave).
 * https://www.mediawiki.org/wiki/API:Main_page
 */

// A Wikimedia pede um User-Agent que identifique o cliente.
const USER_AGENT = "MarginaliaDiario/0.1 (app pessoal; uso local)";
const TIMEOUT_MS = 15_000;
const MIN_CARACTERES = 600;
const MAX_CARACTERES = 6000;

type Opcoes = { idioma?: string; fetch?: typeof fetch };

export class PesquisaWikipedia implements Pesquisa {
    private readonly idioma: string;
    private readonly fetch: typeof fetch;

    constructor({ idioma = "pt", fetch: f = globalThis.fetch }: Opcoes = {}) {
        this.idioma = idioma;
        this.fetch = f;
    }

    private get api() {
        return `https://${this.idioma}.wikipedia.org/w/api.php`;
    }

    private async chamar(params: Record<string, string>): Promise<unknown> {
        const url = new URL(this.api);
        url.search = new URLSearchParams({
            format: "json",
            formatversion: "2",
            ...params,
        }).toString();
        let res: Response;
        try {
            res = await this.fetch(url, {
                headers: { "User-Agent": USER_AGENT, "Api-User-Agent": USER_AGENT },
                signal: AbortSignal.timeout(TIMEOUT_MS),
            });
        } catch (e) {
            throw new ErroIA(
                ehTempoEsgotado(e) ? "tempo_esgotado" : "indisponivel",
                "Não consegui acessar a Wikipédia para buscar as referências. Confira a internet e tente de novo.",
                { cause: e },
            );
        }
        if (res.status === 429) {
            throw new ErroIA("limite", "A Wikipédia limitou as buscas por agora. Espere um minuto e tente de novo.");
        }
        if (!res.ok) {
            throw new ErroIA("indisponivel", `A Wikipédia respondeu com erro ${res.status}.`);
        }
        return res.json();
    }

    async buscar(termo: string, limite = 5): Promise<string[]> {
        const t = termo.trim();
        if (!t) return [];
        const dados = (await this.chamar({
            action: "query",
            list: "search",
            srsearch: t,
            srnamespace: "0",
            srlimit: String(limite),
            srprop: "",
        })) as { query?: { search?: { title?: unknown }[] } };
        return (dados.query?.search ?? [])
            .map((r) => r.title)
            .filter((x): x is string => typeof x === "string");
    }

    async obter(titulo: string): Promise<Fonte | null> {
        const dados = (await this.chamar({
            action: "query",
            prop: "extracts|info|revisions|pageprops",
            titles: titulo,
            redirects: "1",
            explaintext: "1",
            exsectionformat: "plain",
            inprop: "url",
            rvprop: "timestamp",
            ppprop: "disambiguation",
        })) as {
            query?: {
                pages?: {
                    missing?: boolean;
                    title?: string;
                    extract?: string;
                    fullurl?: string;
                    revisions?: { timestamp?: string }[];
                    pageprops?: { disambiguation?: unknown };
                }[];
            };
        };

        const p = dados.query?.pages?.[0];
        if (!p || p.missing || !p.title || !p.fullurl) return null;
        // Páginas de desambiguação não servem de referência.
        if (p.pageprops && "disambiguation" in p.pageprops) return null;

        const texto = limparTexto(p.extract ?? "");
        if (texto.length < MIN_CARACTERES) return null;

        const revisao = p.revisions?.[0]?.timestamp;
        return {
            titulo: p.title,
            url: p.fullurl,
            texto: cortar(texto, MAX_CARACTERES),
            fonte: "Wikipédia, a enciclopédia livre",
            autor: "Colaboradores da Wikipédia",
            publicadoEm: revisao ? `${revisao.slice(0, 10)} (última revisão)` : null,
            consultadoEm: new Date(),
            tipoMaterial: "Verbete de enciclopédia",
        };
    }

    async verificar(url: string): Promise<boolean> {
        try {
            const u = new URL(url);
            if (u.protocol !== "https:") return false;
            const res = await this.fetch(u, {
                method: "HEAD",
                redirect: "follow",
                headers: { "User-Agent": USER_AGENT },
                signal: AbortSignal.timeout(TIMEOUT_MS),
            });
            return res.ok;
        } catch {
            return false;
        }
    }
}

/** Tira seções de rodapé (Referências, Ligações externas…) e espaços sobrando. */
export function limparTexto(extract: string): string {
    const rodape =
        /\n\s*(Referências|Notas|Bibliografia|Ligações externas|Ver também|Leitura adicional|Fontes)\s*\n/i;
    const corte = extract.search(rodape);
    const corpo = corte >= 0 ? extract.slice(0, corte) : extract;
    return corpo
        .split("\n")
        .map((l) => l.trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

/** Corta no fim de um parágrafo (ou frase) antes de `max` caracteres. */
export function cortar(texto: string, max: number): string {
    if (texto.length <= max) return texto;
    const trecho = texto.slice(0, max);
    const paragrafo = trecho.lastIndexOf("\n\n");
    if (paragrafo > max * 0.5) return trecho.slice(0, paragrafo).trim();
    const frase = trecho.lastIndexOf(". ");
    return (frase > max * 0.5 ? trecho.slice(0, frase + 1) : trecho).trim();
}
