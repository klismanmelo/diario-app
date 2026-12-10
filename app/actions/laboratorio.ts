"use server";

import { db } from "@/src/prisma/db";
import { revalidatePath } from "next/cache";
import {
    criarProvedor,
    ehErroIA,
    lerConfigIA,
} from "../libs/ia";
import { gerarExercicioIA } from "../libs/ia/gerador";
import { PesquisaWikipedia } from "../libs/pesquisa/wikipedia";
import {
    ehCategoria,
    ehNivel,
    ehOrigemReferencia,
    ehStatus,
    type Categoria,
    type Nivel,
    type OrigemExercicio,
    type OrigemReferencia,
    type StatusExercicio,
} from "../libs/laboratorio";

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */

export type Resultado<T = { id: string }> =
    | ({ ok: true } & T)
    | { ok: false; error: string };

export type ExercicioResumo = {
    id: string;
    titulo: string;
    tema: string;
    questaoCentral: string;
    categoria: Categoria;
    nivel: Nivel;
    status: StatusExercicio;
    origem: OrigemExercicio;
    criadoEm: string;
    atualizadoEm: string;
    concluidoEm: string | null;
    /** Data já formatada para exibir ("10 de dezembro de 2026"). */
    data: string;
};

export type Referencia = {
    id: string;
    posicao: number;
    titulo: string;
    conteudo: string;
    autor: string | null;
    fonte: string;
    url: string | null;
    publicadoEm: string | null;
    consultadoEm: string;
    origem: OrigemReferencia;
    tipoMaterial: string | null;
};

export type Resposta = {
    id: string;
    conteudo: string;
    segundosEscrevendo: number;
    iniciadoEm: string;
    atualizadoEm: string;
    concluidoEm: string | null;
};

export type ExercicioCompleto = ExercicioResumo & {
    contexto: string;
    objetivo: string | null;
    referencias: Referencia[];
    resposta: Resposta | null;
};

export type NovaReferenciaInput = {
    titulo: string;
    conteudo: string;
    autor?: string;
    fonte: string;
    url?: string;
    publicadoEm?: string;
    /** ISO; quando ausente, usa o momento do cadastro. */
    consultadoEm?: string;
    origem: OrigemReferencia;
    tipoMaterial?: string;
};

export type NovoExercicioInput = {
    titulo: string;
    tema: string;
    questaoCentral: string;
    contexto: string;
    objetivo?: string;
    categoria: Categoria;
    nivel: Nivel;
    referencias: NovaReferenciaInput[];
};

export type SalvarRespostaInput = {
    exercicioId: string;
    conteudo: string;
    /** Segundos escritos desde o último salvamento (o editor mede e envia). */
    segundos?: number;
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const TZ = "America/Sao_Paulo";
const REFERENCIAS_POR_EXERCICIO = 2;
// Um salvamento não soma mais que isso, para um relógio travado não inflar o total.
const MAX_SEGUNDOS_POR_SALVAMENTO = 60 * 60;

const formatDia = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TZ,
});

type ExercicioRow = {
    id: string;
    title: string;
    theme: string;
    centralQuestion: string;
    context: string;
    objective: string | null;
    category: string;
    difficulty: string;
    status: string;
    origin: string;
    createdAt: Date | string;
    updatedAt: Date | string;
    completedAt: Date | string | null;
};

type ReferenciaRow = {
    id: string;
    position: number;
    title: string;
    content: string;
    author: string | null;
    sourceName: string;
    sourceUrl: string | null;
    publishedAt: string | null;
    consultedAt: Date | string;
    referenceType: string;
    materialType: string | null;
};

type RespostaRow = {
    id: string;
    content: string;
    writingSeconds: number;
    startedAt: Date | string;
    updatedAt: Date | string;
    completedAt: Date | string | null;
};

const CAMPOS_EXERCICIO = [
    "id",
    "title",
    "theme",
    "centralQuestion",
    "context",
    "objective",
    "category",
    "difficulty",
    "status",
    "origin",
    "createdAt",
    "updatedAt",
    "completedAt",
] as const;

function iso(d: Date | string): string {
    return new Date(d).toISOString();
}

function isoOuNull(d: Date | string | null): string | null {
    return d ? iso(d) : null;
}

function texto(v: unknown): string {
    return typeof v === "string" ? v.trim() : "";
}

function textoOuNull(v: unknown): string | null {
    return texto(v) || null;
}

function usuarioAtual(): string | null {
    return process.env.DEFAULT_USER_ID || null;
}

function revalidarLaboratorio(id?: string) {
    revalidatePath("/laboratorio");
    if (id) revalidatePath(`/laboratorio/${id}`);
}

function paraResumo(e: ExercicioRow): ExercicioResumo {
    return {
        id: e.id,
        titulo: e.title,
        tema: e.theme,
        questaoCentral: e.centralQuestion,
        categoria: e.category as Categoria,
        nivel: e.difficulty as Nivel,
        status: e.status as StatusExercicio,
        origem: e.origin === "ia" ? "ia" : "manual",
        criadoEm: iso(e.createdAt),
        atualizadoEm: iso(e.updatedAt),
        concluidoEm: isoOuNull(e.completedAt),
        data: formatDia.format(new Date(e.completedAt ?? e.createdAt)),
    };
}

function paraReferencia(r: ReferenciaRow): Referencia {
    return {
        id: r.id,
        posicao: r.position,
        titulo: r.title,
        conteudo: r.content,
        autor: r.author,
        fonte: r.sourceName,
        url: r.sourceUrl,
        publicadoEm: r.publishedAt,
        consultadoEm: iso(r.consultedAt),
        origem: r.referenceType as OrigemReferencia,
        tipoMaterial: r.materialType,
    };
}

function paraResposta(r: RespostaRow): Resposta {
    return {
        id: r.id,
        conteudo: r.content,
        segundosEscrevendo: r.writingSeconds,
        iniciadoEm: iso(r.startedAt),
        atualizadoEm: iso(r.updatedAt),
        concluidoEm: isoOuNull(r.completedAt),
    };
}

function segundosValidos(s: unknown): number {
    if (typeof s !== "number" || !Number.isFinite(s) || s <= 0) return 0;
    return Math.min(Math.round(s), MAX_SEGUNDOS_POR_SALVAMENTO);
}

function urlValida(url: string): boolean {
    try {
        const u = new URL(url);
        return u.protocol === "https:" || u.protocol === "http:";
    } catch {
        return false;
    }
}

/* ------------------------------------------------------------------ */
/* Leitura                                                             */
/* ------------------------------------------------------------------ */

/**
 * Exercícios da pessoa, do mais recente (última atividade) para o mais antigo.
 * Com `status`, traz só os daquele status (ex.: "concluido" para o histórico).
 */
export async function listarExercicios(
    status?: StatusExercicio,
): Promise<ExercicioResumo[]> {
    const userId = usuarioAtual();
    if (!userId) return [];
    if (status !== undefined && !ehStatus(status)) return [];

    try {
        const base = db.orm.public.WritingExercise.where(
            status ? { userId, status } : { userId },
        );
        const rows = await base
            .select(...CAMPOS_EXERCICIO)
            .orderBy((e) => e.updatedAt.desc())
            .all();
        return (rows as ExercicioRow[]).map(paraResumo);
    } catch (e) {
        console.error("Erro ao listar exercícios:", e);
        return [];
    }
}

/** Um exercício com as referências (em ordem) e a resposta, se houver. */
export async function obterExercicio(id: string): Promise<ExercicioCompleto | null> {
    const userId = usuarioAtual();
    if (!userId || !id) return null;

    try {
        const row = await db.orm.public.WritingExercise
            .where({ id, userId })
            .select(...CAMPOS_EXERCICIO)
            .include("references", (r) =>
                r
                    .select(
                        "id",
                        "position",
                        "title",
                        "content",
                        "author",
                        "sourceName",
                        "sourceUrl",
                        "publishedAt",
                        "consultedAt",
                        "referenceType",
                        "materialType",
                    )
                    .orderBy((ref) => ref.position.asc()),
            )
            .include("response", (r) =>
                r.select(
                    "id",
                    "content",
                    "writingSeconds",
                    "startedAt",
                    "updatedAt",
                    "completedAt",
                ),
            )
            .first();
        if (!row) return null;

        const e = row as unknown as ExercicioRow & {
            references: ReferenciaRow[];
            response: RespostaRow | null;
        };

        return {
            ...paraResumo(e),
            contexto: e.context,
            objetivo: e.objective,
            referencias: e.references.map(paraReferencia),
            resposta: e.response ? paraResposta(e.response) : null,
        };
    } catch (e) {
        console.error("Erro ao buscar exercício:", e);
        return null;
    }
}

/* ------------------------------------------------------------------ */
/* Cadastro manual                                                     */
/* ------------------------------------------------------------------ */

function validarExercicio(input: NovoExercicioInput): string | null {
    if (!texto(input.titulo)) return "Dê um título ao exercício.";
    if (!texto(input.tema)) return "Informe o tema.";
    if (!texto(input.questaoCentral)) return "Escreva a questão central.";
    if (!texto(input.contexto)) return "Escreva a contextualização.";
    if (!ehCategoria(input.categoria)) return "Escolha uma categoria válida.";
    if (!ehNivel(input.nivel)) return "Escolha um nível válido.";

    const refs = Array.isArray(input.referencias) ? input.referencias : [];
    if (refs.length !== REFERENCIAS_POR_EXERCICIO) {
        return `Cadastre ${REFERENCIAS_POR_EXERCICIO} textos de referência.`;
    }
    for (const [i, r] of refs.entries()) {
        const n = i + 1;
        if (!texto(r.titulo)) return `Dê um título à referência ${n}.`;
        if (!texto(r.conteudo)) return `Escreva o texto da referência ${n}.`;
        if (!texto(r.fonte)) return `Informe a fonte da referência ${n}.`;
        if (!ehOrigemReferencia(r.origem)) {
            return `Diga se a referência ${n} é um texto original ou uma síntese.`;
        }
        const url = texto(r.url);
        if (url && !urlValida(url)) return `A URL da referência ${n} não é válida.`;
        if (r.consultadoEm && Number.isNaN(new Date(r.consultadoEm).getTime())) {
            return `A data de consulta da referência ${n} não é válida.`;
        }
    }
    return null;
}

/** Cadastra um exercício com as duas referências, tudo numa transação. */
export async function criarExercicio(
    input: NovoExercicioInput,
): Promise<Resultado> {
    return inserirExercicio(input, "manual");
}

/** Grava o exercício e as referências. A origem não vem do formulário. */
async function inserirExercicio(
    input: NovoExercicioInput,
    origem: OrigemExercicio,
): Promise<Resultado> {
    const userId = usuarioAtual();
    if (!userId) {
        return { ok: false, error: "DEFAULT_USER_ID não configurado no .env." };
    }

    const erro = validarExercicio(input);
    if (erro) return { ok: false, error: erro };

    try {
        const agora = new Date();
        const id = await db.transaction(async (tx) => {
            const exercicio = await tx.orm.public.WritingExercise.create({
                userId,
                title: texto(input.titulo),
                theme: texto(input.tema),
                centralQuestion: texto(input.questaoCentral),
                context: texto(input.contexto),
                objective: textoOuNull(input.objetivo),
                category: input.categoria,
                difficulty: input.nivel,
                origin: origem,
            });

            for (const [i, r] of input.referencias.entries()) {
                await tx.orm.public.ReferenceText.create({
                    exerciseId: exercicio.id,
                    position: i + 1,
                    title: texto(r.titulo),
                    content: texto(r.conteudo),
                    author: textoOuNull(r.autor),
                    sourceName: texto(r.fonte),
                    sourceUrl: textoOuNull(r.url),
                    publishedAt: textoOuNull(r.publicadoEm),
                    consultedAt: r.consultadoEm ? new Date(r.consultadoEm) : agora,
                    referenceType: r.origem,
                    materialType: textoOuNull(r.tipoMaterial),
                });
            }
            return exercicio.id;
        });

        revalidarLaboratorio();
        return { ok: true, id };
    } catch (e) {
        console.error("Erro ao criar exercício:", e);
        return { ok: false, error: "Não foi possível salvar o exercício. Tente novamente." };
    }
}

/* ------------------------------------------------------------------ */
/* Escrita: autosave e finalização                                      */
/* ------------------------------------------------------------------ */

type SalvoResultado = Resultado<{ id: string; salvoEm: string; status: StatusExercicio }>;

type GravacaoInterna =
    | { erro: string }
    | { id: string; salvoEm: string; status: StatusExercicio; mudouStatus: boolean };

/**
 * Grava o texto da resposta e soma o tempo de escrita. Cria a resposta no
 * primeiro salvamento e move o exercício para "em andamento". Com
 * `finalizar`, marca resposta e exercício como concluídos.
 */
async function gravarResposta(
    { exercicioId, conteudo, segundos }: SalvarRespostaInput,
    finalizar: boolean,
): Promise<SalvoResultado> {
    const userId = usuarioAtual();
    if (!userId) {
        return { ok: false, error: "DEFAULT_USER_ID não configurado no .env." };
    }
    if (!exercicioId) return { ok: false, error: "Exercício não informado." };
    if (typeof conteudo !== "string") return { ok: false, error: "Texto inválido." };
    if (finalizar && !conteudo.trim()) {
        return { ok: false, error: "Escreva algo antes de finalizar." };
    }

    const delta = segundosValidos(segundos);

    try {
        const resultado = await db.transaction(async (tx): Promise<GravacaoInterna> => {
            const exercicio = await tx.orm.public.WritingExercise
                .where({ id: exercicioId, userId })
                .select("id", "status")
                .forUpdate()
                .first();
            if (!exercicio) return { erro: "Exercício não encontrado." };
            if (exercicio.status === "concluido") {
                return { erro: "Este exercício já foi finalizado." };
            }

            const agora = new Date();
            const atual = await tx.orm.public.WritingResponse
                .where({ exerciseId: exercicioId })
                .select("id", "writingSeconds")
                .first();

            const dados = {
                content: conteudo,
                writingSeconds: (atual?.writingSeconds ?? 0) + delta,
                ...(finalizar ? { completedAt: agora } : {}),
            };

            const resposta = atual
                ? await tx.orm.public.WritingResponse
                      .where({ id: atual.id })
                      .select("id", "updatedAt")
                      .update(dados)
                : await tx.orm.public.WritingResponse
                      .select("id", "updatedAt")
                      .create({ exerciseId: exercicioId, ...dados });
            if (!resposta) return { erro: "Não foi possível salvar." };

            const status: StatusExercicio = finalizar ? "concluido" : "em_andamento";
            if (exercicio.status !== status) {
                await tx.orm.public.WritingExercise.where({ id: exercicioId }).update(
                    finalizar ? { status, completedAt: agora } : { status },
                );
            }

            return {
                id: resposta.id,
                salvoEm: iso(resposta.updatedAt),
                status,
                mudouStatus: exercicio.status !== status,
            };
        });

        if ("erro" in resultado) return { ok: false, error: resultado.erro };

        // O autosave roda a cada poucos segundos: só revalida quando o status muda.
        if (resultado.mudouStatus) revalidarLaboratorio(exercicioId);

        return {
            ok: true,
            id: resultado.id,
            salvoEm: resultado.salvoEm,
            status: resultado.status,
        };
    } catch (e) {
        console.error(finalizar ? "Erro ao finalizar exercício:" : "Erro ao salvar rascunho:", e);
        return { ok: false, error: "Não foi possível salvar. Tente novamente." };
    }
}

/** Autosave do editor: salva o rascunho sem finalizar. Aceita texto vazio. */
export async function salvarRascunho(input: SalvarRespostaInput): Promise<SalvoResultado> {
    return gravarResposta(input, false);
}

/** Salva o texto final e conclui o exercício (status, datas e tempo de escrita). */
export async function finalizarExercicio(
    input: SalvarRespostaInput,
): Promise<SalvoResultado> {
    return gravarResposta(input, true);
}

/* ------------------------------------------------------------------ */
/* Geração por IA (Fase 2)                                              */
/* ------------------------------------------------------------------ */

/**
 * Pede ao agente um exercício novo e grava como "Gerado por IA". Categoria e
 * nível são opcionais: sem eles, o agente escolhe (equilíbrio 40/30/30 do .env).
 * Pode levar de 30 s a alguns minutos com um modelo local.
 */
export async function gerarExercicio(
    categoria?: Categoria,
    nivel?: Nivel,
): Promise<Resultado> {
    const userId = usuarioAtual();
    if (!userId) {
        return { ok: false, error: "DEFAULT_USER_ID não configurado no .env." };
    }
    if (categoria !== undefined && !ehCategoria(categoria)) {
        return { ok: false, error: "Escolha uma categoria válida." };
    }
    if (nivel !== undefined && !ehNivel(nivel)) {
        return { ok: false, error: "Escolha um nível válido." };
    }

    const inicio = Date.now();
    try {
        const config = lerConfigIA();
        const anteriores = (await listarExercicios()).map((e) => ({
            categoria: e.categoria,
            titulo: e.titulo,
            tema: e.tema,
            criadoEm: e.criadoEm,
        }));

        const exercicio = await gerarExercicioIA(
            { categoria, nivel },
            {
                provedor: criarProvedor(config),
                pesquisa: new PesquisaWikipedia(),
                anteriores,
                distribuicao: config.distribuicao,
                aoAvancar: (etapa, detalhe) =>
                    console.info(`[gerarExercicio] ${etapa}${detalhe ? `: ${detalhe}` : ""}`),
            },
        );

        const r = await inserirExercicio(exercicio, "ia");
        console.info(`[gerarExercicio] ${r.ok ? "gravado" : "falhou"} em ${Math.round((Date.now() - inicio) / 1000)} s`);
        return r;
    } catch (e) {
        if (ehErroIA(e)) {
            console.warn(`[gerarExercicio] ${e.codigo}: ${e.message}`);
            return { ok: false, error: e.message };
        }
        console.error("Erro ao gerar exercício:", e);
        return { ok: false, error: "Não foi possível gerar o exercício. Tente novamente." };
    }
}
