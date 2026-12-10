import { ErroIA } from "../erros";
import { campoTexto, ehObjeto, gerarJSON, type EsquemaJSON, type ProvedorLLM } from "../provedor";
import { normalizar } from "./contexto";
import { cortar } from "../../pesquisa/wikipedia";
import type { Fonte, Pesquisa } from "../../pesquisa/tipos";
import type { PropostaGerada, ReferenciaGerada, TemaEscolhido } from "./tipos";

const QUANTIDADE = 2;
const RESULTADOS_POR_TERMO = 4;
const MAX_TEXTO_FONTE = 4000;
const MAX_ORIGINAL = 1800;

/**
 * Busca fontes reais para os termos, uma por termo quando possível, para as
 * duas referências terem abordagens diferentes. Só aceita artigos que
 * existem, têm texto suficiente e cuja URL responde.
 */
export async function buscarFontes(
    pesquisa: Pesquisa,
    termos: string[],
    quantidade = QUANTIDADE,
): Promise<Fonte[]> {
    const escolhidas: Fonte[] = [];
    const vistos = new Set<string>();
    const candidatos = new Map<string, string[]>();

    for (const termo of termos) {
        candidatos.set(termo, await pesquisa.buscar(termo, RESULTADOS_POR_TERMO));
    }

    // Duas voltas: na primeira, no máximo uma fonte por termo (diversidade);
    // na segunda, completa com o que sobrou.
    for (const umaPorTermo of [true, false]) {
        for (const termo of termos) {
            if (escolhidas.length >= quantidade) return escolhidas;
            for (const titulo of candidatos.get(termo) ?? []) {
                if (vistos.has(titulo)) continue;
                vistos.add(titulo);
                const fonte = await pesquisa.obter(titulo);
                if (!fonte || escolhidas.some((f) => f.url === fonte.url)) continue;
                if (!(await pesquisa.verificar(fonte.url))) continue;
                escolhidas.push(fonte);
                if (umaPorTermo || escolhidas.length >= quantidade) break;
            }
        }
    }
    return escolhidas;
}

const PALAVRAS_VAZIAS = new Set(["teoria", "historia", "efeito", "lista", "sobre", "para", "entre", "como"]);

/**
 * True se a síntese fala do assunto do artigo: o texto precisa citar o título
 * (ou uma das palavras principais dele) logo no começo.
 */
export function falaDoArtigo(conteudo: string, tituloArtigo: string): boolean {
    const inicio = normalizar(conteudo.slice(0, 400));
    const titulo = normalizar(tituloArtigo.replace(/\(.*?\)/g, ""));
    if (!titulo) return true;
    if (inicio.includes(titulo)) return true;
    const palavras = titulo.split(" ").filter((p) => p.length >= 4 && !PALAVRAS_VAZIAS.has(p));
    // Compara pelo radical (5 letras) para aceitar plural e flexões.
    return palavras.some((p) => inicio.includes(p.slice(0, 5)));
}

const ESQUEMA_SINTESE: EsquemaJSON = {
    type: "object",
    properties: { conteudo: { type: "string" } },
    required: ["conteudo"],
};

/**
 * Pede ao modelo uma síntese da fonte, só com o que está no texto dela. Se o
 * modelo falhar, devolve null e quem chamou usa o trecho original.
 */
async function sintetizar(
    provedor: ProvedorLLM,
    fonte: Fonte,
    tema: TemaEscolhido,
    proposta: PropostaGerada,
): Promise<string | null> {
    const sistema = [
        "Você escreve textos de referência para exercícios de escrita, em português do Brasil.",
        "Use apenas informações presentes no texto-fonte fornecido. Não invente fatos, datas, citações ou autores.",
        "O texto deve apresentar conceitos e dar repertório, mas não pode responder à questão nem defender uma posição.",
        "A síntese é sobre o assunto do verbete, não sobre o tema do exercício: não troque um pelo outro.",
        "Responda só com o JSON pedido.",
    ].join(" ");
    const usuario = [
        `Questão central do exercício: ${proposta.questaoCentral}`,
        `Tema: ${tema.tema}`,
        "",
        `Texto-fonte (verbete "${fonte.titulo}"):`,
        '"""',
        cortar(fonte.texto, MAX_TEXTO_FONTE),
        '"""',
        "",
        `Devolva "conteudo": uma síntese de 3 parágrafos curtos, separados por uma linha em branco, com o que o texto-fonte traz de mais útil para pensar a questão. A primeira frase deve dizer o que é "${fonte.titulo}", como o texto-fonte define.`,
    ].join("\n");

    try {
        const r = await gerarJSON<{ conteudo: string }>(provedor, { sistema, usuario, esquema: ESQUEMA_SINTESE, temperatura: 0.3 }, (v) => {
            if (!ehObjeto(v)) return { erro: "a resposta não é um objeto" };
            const conteudo = campoTexto(v, "conteudo", { min: 300, max: 3500 });
            if (typeof conteudo !== "string") return conteudo;
            if (/https?:\/\//i.test(conteudo)) return { erro: "não inclua links no texto" };
            if (!falaDoArtigo(conteudo, fonte.titulo)) {
                return { erro: `a síntese precisa falar de "${fonte.titulo}" desde a primeira frase` };
            }
            return { conteudo };
        });
        return r.conteudo;
    } catch (e) {
        if (e instanceof ErroIA && e.codigo === "resposta_invalida") return null;
        throw e;
    }
}

/** Etapa 4: duas referências verificadas, sintetizadas a partir das fontes. */
export async function montarReferencias(
    provedor: ProvedorLLM,
    pesquisa: Pesquisa,
    tema: TemaEscolhido,
    proposta: PropostaGerada,
): Promise<ReferenciaGerada[]> {
    const termos = [...tema.termosBusca, tema.assunto];
    const fontes = await buscarFontes(pesquisa, termos);
    if (fontes.length < QUANTIDADE) {
        throw new ErroIA(
            "fontes",
            "Não encontrei duas fontes verificáveis para este tema na Wikipédia.",
        );
    }

    const referencias: ReferenciaGerada[] = [];
    for (const fonte of fontes) {
        const sintese = await sintetizar(provedor, fonte, tema, proposta);
        referencias.push({
            titulo: fonte.titulo,
            // Síntese marcada como tal; sem síntese, o próprio trecho da fonte.
            conteudo: sintese ?? cortar(fonte.texto, MAX_ORIGINAL),
            origem: sintese ? "sintese" : "original",
            autor: fonte.autor,
            fonte: fonte.fonte,
            url: fonte.url,
            publicadoEm: fonte.publicadoEm ?? undefined,
            consultadoEm: fonte.consultadoEm.toISOString(),
            tipoMaterial: fonte.tipoMaterial,
        });
    }
    return referencias;
}
