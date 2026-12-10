import "dotenv/config";
import { criarProvedor, lerConfigIA } from "../app/libs/ia";
import { gerarExercicioIA } from "../app/libs/ia/gerador";
import { PesquisaWikipedia } from "../app/libs/pesquisa/wikipedia";
import { ehCategoria, ehNivel, type Categoria, type Nivel } from "../app/libs/laboratorio";

/**
 * Gera exercícios com o provedor do .env (Ollama + Wikipédia) e mostra no
 * terminal, sem gravar no banco. Serve para testar o modelo e os prompts.
 *
 *   npm run gerar:amostra                      # 4 combinações de teste
 *   npm run gerar:amostra -- filosofia desafio # uma combinação
 */
const PADRAO: [Categoria, Nivel][] = [
    ["filosofia", "exploracao"],
    ["tecnologia", "aprofundamento"],
    ["historia", "desafio"],
    ["psicologia", "exploracao"],
];

async function main() {
    const [c, n] = process.argv.slice(2);
    const combos: [Categoria | undefined, Nivel | undefined][] = c || n
        ? [[ehCategoria(c) ? c : undefined, ehNivel(n) ? n : undefined]]
        : PADRAO;

    const config = lerConfigIA();
    console.log(`Provedor: ${config.provedor} · modelo: ${config.modelo}\n`);
    let falhas = 0;

    for (const [categoria, nivel] of combos) {
        const inicio = Date.now();
        console.log(`=== ${categoria ?? "qualquer"} / ${nivel ?? "qualquer"} ===`);
        try {
            const ex = await gerarExercicioIA(
                { categoria, nivel },
                {
                    provedor: criarProvedor(config),
                    pesquisa: new PesquisaWikipedia(),
                    anteriores: [],
                    distribuicao: config.distribuicao,
                    aoAvancar: (etapa, detalhe) => console.log(`  · ${etapa}${detalhe ? `: ${detalhe}` : ""}`),
                },
            );
            console.log(`\nTítulo: ${ex.titulo}\nTema: ${ex.tema}\nCategoria/nível: ${ex.categoria} / ${ex.nivel}`);
            console.log(`Questão: ${ex.questaoCentral}\n\nContexto:\n${ex.contexto}\n\nObjetivo: ${ex.objetivo}`);
            for (const [i, r] of ex.referencias.entries()) {
                console.log(`\n--- Referência ${i + 1} (${r.origem}) ---\n${r.titulo} · ${r.url}\n${r.conteudo.slice(0, 600)}${r.conteudo.length > 600 ? "…" : ""}`);
            }
        } catch (e) {
            falhas++;
            console.error(`  ✖ ${e instanceof Error ? e.message : String(e)}`);
        }
        console.log(`\n(${Math.round((Date.now() - inicio) / 1000)} s)\n`);
    }
    if (falhas) process.exit(1);
}

main();
