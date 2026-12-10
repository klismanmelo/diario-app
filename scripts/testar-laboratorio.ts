import "dotenv/config";
import assert from "node:assert/strict";
import { db } from "../src/prisma/db";
import {
    criarExercicio,
    finalizarExercicio,
    listarExercicios,
    obterExercicio,
    salvarRascunho,
} from "../app/actions/laboratorio";

/**
 * Teste de ponta a ponta das server actions do Laboratório de Escrita contra o
 * banco local. Cria um exercício de teste, escreve, finaliza e apaga no fim.
 *
 *   npm run test:lab   (com o npm run dev rodando)
 */
const TITULO = `[teste] Laboratório ${Date.now()}`;

const referencia = (n: number) => ({
    titulo: `Referência ${n}`,
    conteudo: `Texto da referência ${n}.`,
    fonte: "Fonte de teste",
    url: "https://example.com/",
    origem: "sintese" as const,
});

async function main() {
    let id: string | undefined;
    try {
        // validação
        const invalido = await criarExercicio({
            titulo: TITULO, tema: "t", questaoCentral: "q", contexto: "c",
            categoria: "filosofia", nivel: "exploracao", referencias: [referencia(1)],
        });
        assert.equal(invalido.ok, false, "deveria exigir duas referências");

        // criar
        const criado = await criarExercicio({
            titulo: TITULO, tema: "Tema", questaoCentral: "Questão?", contexto: "Contexto",
            objetivo: "Objetivo", categoria: "filosofia", nivel: "exploracao",
            referencias: [referencia(1), referencia(2)],
        });
        assert.ok(criado.ok, !criado.ok ? criado.error : "");
        id = criado.id;
        console.log("✔ criarExercicio");

        // listar e buscar
        const disponiveis = await listarExercicios("disponivel");
        assert.ok(disponiveis.some((e) => e.id === id));
        const ex = await obterExercicio(id);
        assert.ok(ex);
        assert.deepEqual(ex.referencias.map((r) => r.posicao), [1, 2]);
        assert.equal(ex.resposta, null);
        console.log("✔ listarExercicios / obterExercicio");

        // finalizar vazio é recusado
        const vazio = await finalizarExercicio({ exercicioId: id, conteudo: "  " });
        assert.equal(vazio.ok, false);

        // autosave
        const r1 = await salvarRascunho({ exercicioId: id, conteudo: "Primeira", segundos: 30 });
        assert.ok(r1.ok && r1.status === "em_andamento", !r1.ok ? r1.error : "");
        const r2 = await salvarRascunho({ exercicioId: id, conteudo: "Primeira versão", segundos: 45 });
        assert.ok(r2.ok);
        const emAndamento = await obterExercicio(id);
        assert.equal(emAndamento?.status, "em_andamento");
        assert.equal(emAndamento?.resposta?.conteudo, "Primeira versão");
        assert.equal(emAndamento?.resposta?.segundosEscrevendo, 75);
        console.log("✔ salvarRascunho");

        // finalizar
        const fim = await finalizarExercicio({ exercicioId: id, conteudo: "Texto final", segundos: 25 });
        assert.ok(fim.ok && fim.status === "concluido", !fim.ok ? fim.error : "");
        const concluido = await obterExercicio(id);
        assert.equal(concluido?.status, "concluido");
        assert.ok(concluido?.concluidoEm);
        assert.ok(concluido?.resposta?.concluidoEm);
        assert.equal(concluido?.resposta?.conteudo, "Texto final");
        assert.equal(concluido?.resposta?.segundosEscrevendo, 100);
        assert.ok((await listarExercicios("concluido")).some((e) => e.id === id));
        console.log("✔ finalizarExercicio");

        // depois de concluído, o texto fica preservado
        const depois = await salvarRascunho({ exercicioId: id, conteudo: "mudança" });
        assert.equal(depois.ok, false);
        assert.equal((await obterExercicio(id))?.resposta?.conteudo, "Texto final");
        console.log("✔ texto concluído não muda");

        console.log("\nTudo certo.");
    } finally {
        if (id) await db.orm.public.WritingExercise.where({ id }).delete();
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => db.close());
