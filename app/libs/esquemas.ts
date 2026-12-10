import { z } from "zod";
import { TIPOS } from "./tipos-pensamento";
import { CATEGORIAS, NIVEIS, ORIGENS_REFERENCIA, STATUS } from "./laboratorio";

/**
 * Formato dos dados que a API aceita. Aqui só se confere o tipo de cada campo
 * e um tamanho máximo; as regras com mensagem amigável ("Dê um título...")
 * ficam nos serviços.
 */

const chaves = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

const textoCurto = z.string().max(500);
const textoLongo = z.string().max(200_000);

export const novaAnotacao = z.object({
    titulo: textoCurto,
    conteudo: textoLongo,
    tipo: z.enum(chaves(TIPOS)).nullable(),
});

export const edicaoAnotacao = z.object({
    titulo: textoCurto,
    conteudo: textoLongo,
});

const novaReferencia = z.object({
    titulo: textoCurto,
    conteudo: textoLongo,
    autor: textoCurto.optional(),
    fonte: textoCurto,
    url: z.string().max(2000).optional(),
    publicadoEm: z.string().max(100).optional(),
    consultadoEm: z.string().max(100).optional(),
    origem: z.enum(chaves(ORIGENS_REFERENCIA)),
    tipoMaterial: textoCurto.optional(),
});

export const novoExercicio = z.object({
    titulo: textoCurto,
    tema: textoCurto,
    questaoCentral: z.string().max(5000),
    contexto: textoLongo,
    objetivo: z.string().max(5000).optional(),
    categoria: z.enum(chaves(CATEGORIAS)),
    nivel: z.enum(chaves(NIVEIS)),
    referencias: z.array(novaReferencia).max(5),
});

export const pedidoGeracao = z.object({
    categoria: z.enum(chaves(CATEGORIAS)).optional(),
    nivel: z.enum(chaves(NIVEIS)).optional(),
});

export const resposta = z.object({
    conteudo: textoLongo,
    segundos: z.number().optional(),
    /** true conclui o exercício; sem ele, é só o autosave do rascunho. */
    finalizar: z.boolean().optional(),
});

export const filtroStatus = z.enum(chaves(STATUS)).optional();
