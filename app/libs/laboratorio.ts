/**
 * Valores e rótulos do Laboratório de Escrita, iguais aos enums nativos do banco
 * (src/prisma/contract.prisma). Ficam fora das server actions para poderem ser
 * importados também por componentes de cliente.
 */

export const CATEGORIAS = {
    filosofia: "Filosofia",
    sociologia: "Sociologia",
    psicologia: "Psicologia e comportamento",
    tecnologia: "Tecnologia",
    ciencia: "Ciência",
    historia: "História",
    politica: "Política e sociedade",
    criatividade: "Criatividade",
    literatura: "Literatura",
    educacao: "Educação",
    cultura: "Cultura",
} as const;

export const NIVEIS = {
    exploracao: "Exploração",
    aprofundamento: "Aprofundamento",
    desafio: "Desafio",
} as const;

export const STATUS = {
    disponivel: "Disponível",
    em_andamento: "Em andamento",
    concluido: "Concluído",
} as const;

export const ORIGENS_REFERENCIA = {
    original: "Texto original",
    sintese: "Síntese a partir da fonte",
} as const;

/** Como o exercício foi criado. */
export const ORIGENS_EXERCICIO = {
    manual: "Cadastrado à mão",
    ia: "Gerado por IA",
} as const;

export type Categoria = keyof typeof CATEGORIAS;
export type Nivel = keyof typeof NIVEIS;
export type StatusExercicio = keyof typeof STATUS;
export type OrigemReferencia = keyof typeof ORIGENS_REFERENCIA;
export type OrigemExercicio = keyof typeof ORIGENS_EXERCICIO;

export function ehCategoria(v: unknown): v is Categoria {
    return typeof v === "string" && v in CATEGORIAS;
}

export function ehNivel(v: unknown): v is Nivel {
    return typeof v === "string" && v in NIVEIS;
}

export function ehStatus(v: unknown): v is StatusExercicio {
    return typeof v === "string" && v in STATUS;
}

export function ehOrigemReferencia(v: unknown): v is OrigemReferencia {
    return typeof v === "string" && v in ORIGENS_REFERENCIA;
}
