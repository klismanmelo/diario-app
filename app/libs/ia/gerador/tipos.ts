import type { Categoria, Nivel, OrigemReferencia } from "../../laboratorio";

/** O que o agente sabe de um exercício anterior (para não repetir temas). */
export type ExercicioAnterior = {
    categoria: Categoria;
    titulo: string;
    tema: string;
    criadoEm: string;
};

export type PedidoGeracao = { categoria?: Categoria; nivel?: Nivel };

/** Familiar, nova perspectiva sobre algo já explorado, ou descoberta. */
export type ModoTema = "familiar" | "perspectiva" | "descoberta";

export type TemaEscolhido = {
    modo: ModoTema;
    categoria: Categoria;
    nivel: Nivel;
    assunto: string;
    tema: string;
    /** Dois termos de busca, com ângulos diferentes, para as referências. */
    termosBusca: [string, string];
};

export type PropostaGerada = {
    titulo: string;
    questaoCentral: string;
    contexto: string;
    objetivo: string;
};

export type ReferenciaGerada = {
    titulo: string;
    conteudo: string;
    autor: string;
    fonte: string;
    url: string;
    publicadoEm?: string;
    consultadoEm: string;
    origem: OrigemReferencia;
    tipoMaterial: string;
};

/** Mesmo formato do NovoExercicioInput das server actions. */
export type ExercicioGerado = PropostaGerada & {
    tema: string;
    categoria: Categoria;
    nivel: Nivel;
    referencias: ReferenciaGerada[];
};

export type EtapaGeracao = "contexto" | "tema" | "proposta" | "referencias";
