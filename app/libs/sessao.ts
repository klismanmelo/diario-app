import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";

/**
 * Quem está logado. É a única porta de entrada para saber o usuário: páginas
 * e rotas da API passam por aqui antes de chamar os serviços.
 */
export type Usuario = {
    id: string;
    nome: string;
    email: string;
};

async function lerSessao(cabecalhos: Headers): Promise<Usuario | null> {
    const sessao = await getAuth().api.getSession({ headers: cabecalhos });
    if (!sessao) return null;
    const { id, name, email } = sessao.user;
    return { id, nome: name ?? "", email };
}

/** Usuário da requisição atual, ou null se ninguém estiver logado. */
export async function getUsuarioAtual(): Promise<Usuario | null> {
    return lerSessao(await headers());
}

/** Para páginas: devolve o usuário ou manda para o login. */
export async function exigirUsuario(): Promise<Usuario> {
    const usuario = await getUsuarioAtual();
    if (!usuario) redirect("/entrar");
    return usuario;
}

/** Para rotas da API: usuário da requisição recebida, ou null. */
export async function usuarioDaRequisicao(request: Request): Promise<Usuario | null> {
    return lerSessao(request.headers);
}
