/** Uma fonte real, como veio do serviço de pesquisa (nada aqui passa pelo LLM). */
export type Fonte = {
    titulo: string;
    url: string;
    /** Texto plano da fonte, já cortado num tamanho razoável. */
    texto: string;
    /** Nome do veículo ou da obra (ex.: "Wikipédia"). */
    fonte: string;
    /** Autor ou instituição responsável pela fonte. */
    autor: string;
    /** Data de publicação ou da última revisão, quando disponível. */
    publicadoEm: string | null;
    consultadoEm: Date;
    tipoMaterial: string;
};

/** Serviço de pesquisa de fontes. Hoje só a Wikipédia; outros entram aqui. */
export interface Pesquisa {
    /** Títulos de artigos que batem com o termo, do mais ao menos relevante. */
    buscar(termo: string, limite?: number): Promise<string[]>;
    /** O artigo completo, ou null se não existir ou for curto demais. */
    obter(titulo: string): Promise<Fonte | null>;
    /** Confere se a URL existe e responde. */
    verificar(url: string): Promise<boolean>;
}
