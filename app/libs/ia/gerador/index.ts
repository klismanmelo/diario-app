import { CATEGORIAS, NIVEIS } from "../../laboratorio";
import type { ConfigIA } from "../config";
import { ErroIA } from "../erros";
import type { ProvedorLLM } from "../provedor";
import type { Pesquisa } from "../../pesquisa/tipos";
import { montarContexto, repeteTema } from "./contexto";
import { elaborarProposta } from "./proposta";
import { montarReferencias } from "./referencias";
import {
    escolherCategoria,
    escolherNivel,
    escolherTema,
    sortearModo,
    type Aleatorio,
} from "./tema";
import type {
    EtapaGeracao,
    ExercicioAnterior,
    ExercicioGerado,
    PedidoGeracao,
} from "./tipos";

export type * from "./tipos";

export type DependenciasGerador = {
    provedor: ProvedorLLM;
    pesquisa: Pesquisa;
    anteriores: ExercicioAnterior[];
    distribuicao: ConfigIA["distribuicao"];
    aleatorio?: Aleatorio;
    /** Chamado no início de cada etapa (para logs). */
    aoAvancar?: (etapa: EtapaGeracao, detalhe?: string) => void;
};

const TENTATIVAS_TEMA = 3;

/**
 * Orquestra as 4 etapas: contexto → tema → proposta → referências. Se o tema
 * repetir um recente ou não render duas fontes verificáveis, tenta outro tema.
 * Não grava nada: devolve o exercício pronto para criarExercicio.
 */
export async function gerarExercicioIA(
    pedido: PedidoGeracao,
    { provedor, pesquisa, anteriores, distribuicao, aleatorio = Math.random, aoAvancar }: DependenciasGerador,
): Promise<ExercicioGerado> {
    aoAvancar?.("contexto");
    const ctx = montarContexto(anteriores);
    const tentados: string[] = [];
    let ultimoErro: ErroIA | null = null;

    for (let i = 0; i < TENTATIVAS_TEMA; i++) {
        const modo = sortearModo(distribuicao, aleatorio);
        const categoria = pedido.categoria ?? escolherCategoria(modo, ctx, aleatorio);
        const nivel = escolherNivel(pedido.nivel, aleatorio);

        aoAvancar?.("tema", `${modo} · ${CATEGORIAS[categoria]} · ${NIVEIS[nivel]}`);
        const tema = await escolherTema(provedor, { modo, categoria, nivel, ctx, evitar: tentados });
        tentados.push(tema.assunto);
        if (repeteTema(tema.assunto, ctx.temasRecentes) || repeteTema(tema.tema, ctx.temasRecentes)) {
            ultimoErro = new ErroIA("resposta_invalida", "O modelo sugeriu temas que já apareceram nos últimos exercícios.");
            continue;
        }

        aoAvancar?.("proposta", tema.tema);
        const proposta = await elaborarProposta(provedor, tema);

        aoAvancar?.("referencias", tema.termosBusca.join(" / "));
        try {
            const referencias = await montarReferencias(provedor, pesquisa, tema, proposta);
            return { ...proposta, tema: tema.tema, categoria, nivel, referencias };
        } catch (e) {
            if (e instanceof ErroIA && e.codigo === "fontes") {
                ultimoErro = e;
                continue;
            }
            throw e;
        }
    }

    throw new ErroIA(
        ultimoErro?.codigo ?? "fontes",
        `${ultimoErro?.message ?? "Não consegui montar o exercício."} Tentei ${TENTATIVAS_TEMA} temas diferentes; tente gerar de novo.`,
    );
}
