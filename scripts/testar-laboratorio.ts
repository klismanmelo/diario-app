import "dotenv/config";
import assert from "node:assert/strict";
import { db } from "../src/prisma/db";
import {
    criarExercicio,
    finalizarExercicio,
    listarExercicios,
    obterExercicio,
    salvarRascunho,
} from "../app/services/laboratorio";
import {
    atualizarEntrada,
    listarEntradas,
    obterEntrada,
    salvarEntrada,
} from "../app/services/anotacoes";
import { adotarDados } from "../app/services/adocao";

/**
 * Teste de ponta a ponta dos serviços do Laboratório de Escrita contra o banco
 * local. Cria dois usuários de teste: o primeiro faz um exercício completo e o
 * segundo confere que não enxerga nem altera nada do primeiro (exercícios e
 * anotações). Apaga tudo no fim.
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

async function criarUsuario(nome: string) {
    const email = `teste-${nome}-${Date.now()}@teste.local`;
    const u = await db.orm.public.User.create({ email, name: `Teste ${nome}` });
    return u.id;
}

async function main() {
    let id: string | undefined;
    const usuarios: string[] = [];
    try {
        const dono = await criarUsuario("dono");
        const outro = await criarUsuario("outro");
        usuarios.push(dono, outro);

        // validação
        const invalido = await criarExercicio(dono, {
            titulo: TITULO, tema: "t", questaoCentral: "q", contexto: "c",
            categoria: "filosofia", nivel: "exploracao", referencias: [referencia(1)],
        });
        assert.equal(invalido.ok, false, "deveria exigir duas referências");

        // criar
        const criado = await criarExercicio(dono, {
            titulo: TITULO, tema: "Tema", questaoCentral: "Questão?", contexto: "Contexto",
            objetivo: "Objetivo", categoria: "filosofia", nivel: "exploracao",
            referencias: [referencia(1), referencia(2)],
        });
        assert.ok(criado.ok, !criado.ok ? criado.error : "");
        id = criado.id;
        console.log("✔ criarExercicio");

        // listar e buscar
        const disponiveis = await listarExercicios(dono, "disponivel");
        assert.ok(disponiveis.some((e) => e.id === id));
        const ex = await obterExercicio(dono, id);
        assert.ok(ex);
        assert.deepEqual(ex.referencias.map((r) => r.posicao), [1, 2]);
        assert.equal(ex.resposta, null);
        console.log("✔ listarExercicios / obterExercicio");

        // finalizar vazio é recusado
        const vazio = await finalizarExercicio(dono, { exercicioId: id, conteudo: "  " });
        assert.equal(vazio.ok, false);

        // autosave
        const r1 = await salvarRascunho(dono, { exercicioId: id, conteudo: "Primeira", segundos: 30 });
        assert.ok(r1.ok && r1.status === "em_andamento", !r1.ok ? r1.error : "");
        const r2 = await salvarRascunho(dono, { exercicioId: id, conteudo: "Primeira versão", segundos: 45 });
        assert.ok(r2.ok);
        const emAndamento = await obterExercicio(dono, id);
        assert.equal(emAndamento?.status, "em_andamento");
        assert.equal(emAndamento?.resposta?.conteudo, "Primeira versão");
        assert.equal(emAndamento?.resposta?.segundosEscrevendo, 75);
        console.log("✔ salvarRascunho");

        // finalizar
        const fim = await finalizarExercicio(dono, { exercicioId: id, conteudo: "Texto final", segundos: 25 });
        assert.ok(fim.ok && fim.status === "concluido", !fim.ok ? fim.error : "");
        const concluido = await obterExercicio(dono, id);
        assert.equal(concluido?.status, "concluido");
        assert.ok(concluido?.concluidoEm);
        assert.ok(concluido?.resposta?.concluidoEm);
        assert.equal(concluido?.resposta?.conteudo, "Texto final");
        assert.equal(concluido?.resposta?.segundosEscrevendo, 100);
        assert.ok((await listarExercicios(dono, "concluido")).some((e) => e.id === id));
        console.log("✔ finalizarExercicio");

        // depois de concluído, o texto fica preservado
        const depois = await salvarRascunho(dono, { exercicioId: id, conteudo: "mudança" });
        assert.equal(depois.ok, false);
        assert.equal((await obterExercicio(dono, id))?.resposta?.conteudo, "Texto final");
        console.log("✔ texto concluído não muda");

        // isolamento entre usuários: exercícios
        assert.equal((await listarExercicios(outro)).some((e) => e.id === id), false);
        assert.equal(await obterExercicio(outro, id), null);
        const invasao = await salvarRascunho(outro, { exercicioId: id, conteudo: "invasão" });
        assert.equal(invasao.ok, false);
        assert.equal((await obterExercicio(dono, id))?.resposta?.conteudo, "Texto final");
        console.log("✔ outro usuário não vê nem altera o exercício");

        // isolamento entre usuários: anotações
        const nota = await salvarEntrada(dono, { titulo: "Teste", conteudo: "Só minha", tipo: "Ideias" });
        assert.ok(nota.ok, !nota.ok ? nota.error : "");
        assert.ok((await listarEntradas(dono)).some((n) => n.id === nota.id));
        assert.equal((await listarEntradas(outro)).length, 0);
        assert.equal(await obterEntrada(outro, nota.id), null);
        const edicao = await atualizarEntrada(outro, nota.id, { titulo: "x", conteudo: "invasão" });
        assert.equal(edicao.ok, false);
        assert.equal((await obterEntrada(dono, nota.id))?.conteudo, "Só minha");
        console.log("✔ outro usuário não vê nem altera a anotação");

        // adoção dos dados de antes do login: tudo do "dono" passa para o "outro"
        const antes = (await listarEntradas(dono)).length;
        const adocao = await adotarDados(dono, outro);
        assert.ok(adocao.ok, !adocao.ok ? adocao.error : "");
        assert.equal(adocao.notas, antes);
        assert.equal(adocao.exercicios, 1);
        assert.equal((await listarEntradas(outro)).length, antes);
        assert.equal((await obterExercicio(outro, id))?.resposta?.conteudo, "Texto final");
        assert.equal(await db.orm.public.User.where({ id: dono }).first(), null);
        console.log("✔ adotarDados passa notas e exercícios e apaga o usuário antigo");

        console.log("\nTudo certo.");
    } finally {
        if (id) await db.orm.public.WritingExercise.where({ id }).delete();
        for (const u of usuarios) {
            await db.orm.public.Entry.where({ userId: u }).deleteAll();
            await db.orm.public.User.where({ id: u }).delete();
        }
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => db.close());
