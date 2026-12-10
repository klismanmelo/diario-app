import { CATEGORIAS, NIVEIS } from "../../laboratorio";
import { campoTexto, ehObjeto, gerarJSON, type EsquemaJSON, type ProvedorLLM } from "../provedor";
import { DESCRICAO_NIVEL } from "./tema";
import type { PropostaGerada, TemaEscolhido } from "./tipos";

const ESQUEMA: EsquemaJSON = {
    type: "object",
    properties: {
        titulo: { type: "string" },
        questao_central: { type: "string" },
        contexto: { type: "string" },
        objetivo: { type: "string" },
    },
    required: ["titulo", "questao_central", "contexto", "objetivo"],
};

export const SISTEMA_PROPOSTA = [
    "Você elabora propostas de escrita reflexiva em português do Brasil, inspiradas na redação do ENEM, mas sem regras formais.",
    "A proposta provoca o pensamento, mas não conduz a uma conclusão: a questão central deve admitir respostas diferentes e defensáveis.",
    "Não diga o que a pessoa deve concluir, não dê a sua opinião e não use frases como \"é importante perceber que\".",
    "Não cite livros, autores, datas ou números que você não tenha certeza que existem.",
    "Responda só com o JSON pedido, em português do Brasil.",
].join(" ");

/** Etapa 3: título, questão central, contexto e objetivo. */
export async function elaborarProposta(provedor: ProvedorLLM, tema: TemaEscolhido): Promise<PropostaGerada> {
    const usuario = [
        `Categoria: ${CATEGORIAS[tema.categoria]}.`,
        `Assunto: ${tema.assunto}.`,
        `Tema: ${tema.tema}.`,
        `Nível: ${NIVEIS[tema.nivel]} (${DESCRICAO_NIVEL[tema.nivel]}).`,
        "",
        "Devolva:",
        '- "titulo": título curto e instigante (até 80 caracteres).',
        '- "questao_central": uma única pergunta aberta, terminada em "?", que permita concordar, discordar ou relativizar.',
        '- "contexto": 2 parágrafos curtos que situam o assunto e mostram por que ele importa, sem tomar partido. Separe os parágrafos com uma linha em branco.',
        '- "objetivo": uma frase dizendo o que a reflexão pode exercitar (ex.: comparar perspectivas, relacionar com a própria experiência).',
    ].join("\n");

    return gerarJSON(provedor, { sistema: SISTEMA_PROPOSTA, usuario, esquema: ESQUEMA, temperatura: 0.7 }, (v) => {
        if (!ehObjeto(v)) return { erro: "a resposta não é um objeto" };
        const titulo = campoTexto(v, "titulo", { min: 4, max: 120 });
        if (typeof titulo !== "string") return titulo;
        const questao = campoTexto(v, "questao_central", { min: 15, max: 400 });
        if (typeof questao !== "string") return questao;
        if (!questao.endsWith("?")) return { erro: '"questao_central" precisa ser uma pergunta terminada em "?"' };
        const contexto = campoTexto(v, "contexto", { min: 150, max: 2500 });
        if (typeof contexto !== "string") return contexto;
        const objetivo = campoTexto(v, "objetivo", { min: 10, max: 400 });
        if (typeof objetivo !== "string") return objetivo;
        return { titulo, questaoCentral: questao, contexto, objetivo };
    });
}
