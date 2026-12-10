import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { lerDistribuicao } from "../app/libs/ia/config";
import { ErroIA } from "../app/libs/ia/erros";
import { ProvedorOllama } from "../app/libs/ia/ollama";
import { gerarJSON, limparTextoModelo, type MensagemJSON, type ProvedorLLM } from "../app/libs/ia/provedor";
import { gerarExercicioIA } from "../app/libs/ia/gerador";
import { montarContexto, repeteTema } from "../app/libs/ia/gerador/contexto";
import { buscarFontes, falaDoArtigo } from "../app/libs/ia/gerador/referencias";
import { escolherCategoria, sortearModo } from "../app/libs/ia/gerador/tema";
import { PesquisaWikipedia, limparTexto } from "../app/libs/pesquisa/wikipedia";
import type { Fonte, Pesquisa } from "../app/libs/pesquisa/tipos";

/**
 * Testes do agente gerador sem rede e sem banco: um LLM falso e uma pesquisa
 * falsa. A geração real (Ollama + Wikipédia) é testada pelo botão no app.
 *
 *   npm run test:gerador
 */

const DIST = { familiar: 40, perspectiva: 30, descoberta: 30 };

/** LLM falso: responde pelo tipo de pedido, olhando o esquema. */
class LLMFalso implements ProvedorLLM {
    readonly nome = "falso";
    readonly modelo = "falso";
    chamadas: MensagemJSON[] = [];
    constructor(private respostas: { tema?: () => unknown; proposta?: () => unknown; sintese?: () => unknown } = {}) {}

    async completarJSON(msg: MensagemJSON): Promise<string> {
        this.chamadas.push(msg);
        const props = Object.keys((msg.esquema.properties ?? {}) as object);
        let v: unknown;
        if (props.includes("termos_busca")) {
            v = this.respostas.tema?.() ?? { assunto: "Estoicismo", tema: "Aceitar o que não controlamos", termos_busca: ["Estoicismo", "Sêneca"] };
        } else if (props.includes("questao_central")) {
            v = this.respostas.proposta?.() ?? {
                titulo: "O que está ao nosso alcance",
                questao_central: "Aceitar o que não controlamos é sabedoria ou resignação?",
                contexto: "Parágrafo um sobre o assunto, situando a discussão de forma neutra e ampla para quem lê. ".repeat(2) + "\n\n" + "Parágrafo dois, com mais contexto e sem tomar partido. ".repeat(2),
                objetivo: "Comparar perspectivas e relacionar com a própria experiência.",
            };
        } else {
            const titulo = /verbete "([^"]+)"/.exec(msg.usuario)?.[1] ?? "";
            v = this.respostas.sintese?.() ?? { conteudo: `${titulo} é o assunto do verbete. ` + "Síntese com conceitos centrais. ".repeat(10) };
        }
        return typeof v === "string" ? v : JSON.stringify(v);
    }
}

function fonte(titulo: string): Fonte {
    return {
        titulo,
        url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(titulo)}`,
        texto: `Texto do verbete ${titulo}. `.repeat(60),
        fonte: "Wikipédia, a enciclopédia livre",
        autor: "Colaboradores da Wikipédia",
        publicadoEm: "2026-11-01 (última revisão)",
        consultadoEm: new Date(),
        tipoMaterial: "Verbete de enciclopédia",
    };
}

/** Pesquisa falsa: cada termo devolve os títulos do mapa; URLs em `quebradas` falham. */
function pesquisaFalsa(mapa: Record<string, string[]>, quebradas: string[] = []): Pesquisa & { verificadas: string[] } {
    const verificadas: string[] = [];
    return {
        verificadas,
        async buscar(termo) {
            return mapa[termo] ?? [];
        },
        async obter(titulo) {
            return titulo.startsWith("curto") ? null : fonte(titulo);
        },
        async verificar(url) {
            verificadas.push(url);
            return !quebradas.some((q) => url.includes(encodeURIComponent(q)));
        },
    };
}

async function teste(nome: string, fn: () => Promise<void> | void) {
    await fn();
    console.log(`✔ ${nome}`);
}

async function main() {
    await teste("lerDistribuicao", () => {
        assert.deepEqual(lerDistribuicao("50,25,25"), { familiar: 50, perspectiva: 25, descoberta: 25 });
        assert.deepEqual(lerDistribuicao("abc"), DIST);
        assert.deepEqual(lerDistribuicao("0,0,0"), DIST);
        assert.deepEqual(lerDistribuicao(undefined), DIST);
    });

    await teste("sortearModo respeita os pesos", () => {
        assert.equal(sortearModo(DIST, () => 0.1), "familiar");
        assert.equal(sortearModo(DIST, () => 0.5), "perspectiva");
        assert.equal(sortearModo(DIST, () => 0.9), "descoberta");
        assert.equal(sortearModo({ familiar: 0, perspectiva: 0, descoberta: 1 }, () => 0), "descoberta");
    });

    await teste("escolherCategoria por modo", () => {
        const ctx = montarContexto([
            { categoria: "filosofia", titulo: "a", tema: "Ética", criadoEm: "2026-12-01" },
            { categoria: "filosofia", titulo: "b", tema: "Liberdade", criadoEm: "2026-12-02" },
            { categoria: "tecnologia", titulo: "c", tema: "IA", criadoEm: "2026-12-03" },
        ]);
        assert.equal(ctx.contagem.filosofia, 2);
        for (let i = 0; i < 20; i++) {
            const r = Math.random;
            assert.ok(["filosofia", "tecnologia"].includes(escolherCategoria("familiar", ctx, r)));
            assert.ok(["filosofia", "tecnologia"].includes(escolherCategoria("perspectiva", ctx, r)));
            assert.ok(!["filosofia", "tecnologia"].includes(escolherCategoria("descoberta", ctx, r)));
        }
    });

    await teste("repeteTema ignora acentos e caixa", () => {
        assert.ok(repeteTema("Ética", ["etica"]));
        assert.ok(repeteTema("Estoicismo", ["O estoicismo hoje"]));
        assert.ok(!repeteTema("Memória coletiva", ["Estoicismo"]));
    });

    await teste("limparTextoModelo conserta escapes e linhas em branco", () => {
        assert.equal(limparTextoModelo("Um.\\\\ \\nDois.  \n\n\n\nTrês. "), "Um.\nDois.\n\nTrês.");
        assert.equal(limparTextoModelo("a\\n\\nb"), "a\n\nb");
    });

    await teste("falaDoArtigo recusa síntese que troca o assunto", () => {
        assert.ok(!falaDoArtigo("A vida útil é um conceito que pode ser entendido como o estudo da vida.", "Biologia"));
        assert.ok(falaDoArtigo("A biologia estuda a vida em vários níveis.", "Biologia"));
        assert.ok(falaDoArtigo("Os vieses cognitivos são padrões de distorção.", "Viés cognitivo"));
        assert.ok(falaDoArtigo("A teoria crítica busca entender a dominação.", "Teoria crítica"));
        assert.ok(!falaDoArtigo("A polarização afeta o debate público.", "Efeito Forer"));
    });

    await teste("gerarJSON tenta de novo e explica o erro", async () => {
        let n = 0;
        const llm: ProvedorLLM = {
            nome: "x",
            modelo: "x",
            async completarJSON(msg) {
                n++;
                if (n === 1) return "isto não é json";
                if (n === 2) {
                    assert.match(msg.usuario, /não era um JSON válido/);
                    return JSON.stringify({ a: 1 });
                }
                return JSON.stringify({ a: 2 });
            },
        };
        const r = await gerarJSON(llm, { sistema: "", usuario: "u", esquema: {} }, (v) =>
            (v as { a: number }).a === 2 ? { a: 2 } : { erro: "a deve ser 2" },
        );
        assert.deepEqual(r, { a: 2 });
        assert.equal(n, 3);

        await assert.rejects(
            gerarJSON(llm, { sistema: "", usuario: "u", esquema: {} }, () => ({ erro: "nunca" }), 2),
            (e: unknown) => e instanceof ErroIA && e.codigo === "resposta_invalida",
        );
    });

    await teste("buscarFontes: uma por termo, distintas e verificadas", async () => {
        const p = pesquisaFalsa({ A: ["curto1", "Quebrado", "Artigo A", "Artigo A2"], B: ["Artigo A", "Artigo B"] }, ["Quebrado"]);
        const f = await buscarFontes(p, ["A", "B"]);
        assert.deepEqual(f.map((x) => x.titulo), ["Artigo A", "Artigo B"]);
        assert.ok(p.verificadas.some((u) => u.includes("Quebrado")), "deveria conferir a URL");
    });

    await teste("gerarExercicioIA monta um exercício completo", async () => {
        const llm = new LLMFalso();
        const ex = await gerarExercicioIA(
            { categoria: "filosofia", nivel: "aprofundamento" },
            {
                provedor: llm,
                pesquisa: pesquisaFalsa({ Estoicismo: ["Estoicismo"], "Sêneca": ["Sêneca"] }),
                anteriores: [],
                distribuicao: DIST,
            },
        );
        assert.equal(ex.categoria, "filosofia");
        assert.equal(ex.nivel, "aprofundamento");
        assert.equal(ex.referencias.length, 2);
        assert.deepEqual(ex.referencias.map((r) => r.titulo), ["Estoicismo", "Sêneca"]);
        assert.ok(ex.referencias.every((r) => r.origem === "sintese" && r.url.startsWith("https://")));
        assert.ok(ex.questaoCentral.endsWith("?"));
        assert.equal(llm.chamadas.length, 4, "tema + proposta + 2 sínteses");
    });

    await teste("síntese inválida ou fora do assunto cai para o trecho original", async () => {
        let n = 0;
        const llm = new LLMFalso({ sintese: () => (n++ % 2 ? { conteudo: "curta" } : { conteudo: "Outro assunto qualquer. ".repeat(20) }) });
        const ex = await gerarExercicioIA(
            {},
            {
                provedor: llm,
                pesquisa: pesquisaFalsa({ Estoicismo: ["Estoicismo"], "Sêneca": ["Sêneca"] }),
                anteriores: [],
                distribuicao: DIST,
            },
        );
        assert.ok(ex.referencias.every((r) => r.origem === "original"));
        assert.ok(ex.referencias[0].conteudo.startsWith("Texto do verbete Estoicismo"));
    });

    await teste("sem fontes suficientes, troca de tema e depois desiste", async () => {
        const llm = new LLMFalso();
        await assert.rejects(
            gerarExercicioIA({}, { provedor: llm, pesquisa: pesquisaFalsa({ Estoicismo: ["Estoicismo"] }), anteriores: [], distribuicao: DIST }),
            (e: unknown) => e instanceof ErroIA && e.codigo === "fontes",
        );
        const temas = llm.chamadas.filter((c) => "termos_busca" in (c.esquema.properties as object));
        assert.equal(temas.length, 3);
        assert.match(temas[2].usuario, /Estoicismo/, "deveria pedir para evitar o tema já tentado");
    });

    await teste("tema repetido é descartado", async () => {
        let n = 0;
        const llm = new LLMFalso({
            tema: () => (n++ === 0
                ? { assunto: "Liberdade", tema: "A liberdade de escolha", termos_busca: ["Liberdade", "Livre-arbítrio"] }
                : { assunto: "Estoicismo", tema: "Aceitar o que não controlamos", termos_busca: ["Estoicismo", "Sêneca"] }),
        });
        const ex = await gerarExercicioIA({}, {
            provedor: llm,
            pesquisa: pesquisaFalsa({ Estoicismo: ["Estoicismo"], "Sêneca": ["Sêneca"], Liberdade: ["Liberdade"], "Livre-arbítrio": ["Livre-arbítrio"] }),
            anteriores: [{ categoria: "filosofia", titulo: "Livres?", tema: "Liberdade", criadoEm: "2026-12-01" }],
            distribuicao: DIST,
        });
        assert.equal(ex.tema, "Aceitar o que não controlamos");
    });

    await teste("Ollama: erros com mensagens claras", async () => {
        const servidor = createServer((req, res) => {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "model 'x' not found" }));
        });
        await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
        const porta = (servidor.address() as AddressInfo).port;
        try {
            const msg = { sistema: "", usuario: "", esquema: {} };
            await assert.rejects(
                new ProvedorOllama({ url: `http://127.0.0.1:${porta}`, modelo: "x", timeoutMs: 5000 }).completarJSON(msg),
                (e: unknown) => e instanceof ErroIA && e.codigo === "modelo_ausente" && /ollama pull x/.test(e.message),
            );
            await assert.rejects(
                new ProvedorOllama({ url: "http://127.0.0.1:1", modelo: "x", timeoutMs: 5000 }).completarJSON(msg),
                (e: unknown) => e instanceof ErroIA && e.codigo === "indisponivel",
            );
        } finally {
            servidor.close();
        }
    });

    await teste("Wikipédia: lê o artigo e recusa desambiguação", async () => {
        const extract = "Introdução do verbete. ".repeat(40) + "\n\n\nReferências\nLivro X";
        const respostas: Record<string, unknown> = {
            Bom: { query: { pages: [{ title: "Bom", fullurl: "https://pt.wikipedia.org/wiki/Bom", extract, revisions: [{ timestamp: "2026-10-05T12:00:00Z" }] }] } },
            Desamb: { query: { pages: [{ title: "Desamb", fullurl: "https://pt.wikipedia.org/wiki/Desamb", extract, pageprops: { disambiguation: "" } }] } },
            Faltando: { query: { pages: [{ title: "Faltando", missing: true }] } },
        };
        const fetchFalso = (async (input: string | URL | Request) => {
            const t = new URL(String(input)).searchParams.get("titles") ?? "";
            return new Response(JSON.stringify(respostas[t]), { status: 200 });
        }) as typeof fetch;
        const w = new PesquisaWikipedia({ fetch: fetchFalso });
        const bom = await w.obter("Bom");
        assert.ok(bom);
        assert.equal(bom.publicadoEm, "2026-10-05 (última revisão)");
        assert.ok(!bom.texto.includes("Livro X"), "deveria cortar o rodapé");
        assert.equal(await w.obter("Desamb"), null);
        assert.equal(await w.obter("Faltando"), null);
        assert.equal(limparTexto("a\n\n\n\nb"), "a\n\nb");
    });

    console.log("\nTodos os testes do gerador passaram.");
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
