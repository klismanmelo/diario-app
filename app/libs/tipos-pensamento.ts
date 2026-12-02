export const TIPOS = {
    Introspeccao: "Introspecção",
    Ideias: "Ideias",
    Leituras: "Leituras",
    Criatividade: "Criatividade",
} as const;

export type TipoPensamento = keyof typeof TIPOS;

// "Introspecção" -> "Introspeccao"
export function tipoDoTitulo(titulo: string): TipoPensamento | null {
    const achado = (Object.keys(TIPOS) as TipoPensamento[]).find(
        (k) => TIPOS[k].toLowerCase() === titulo.trim().toLowerCase(),
    );
    return achado ?? null;
}