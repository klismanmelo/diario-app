"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { api } from "@/app/libs/api";
import type { NovaReferenciaInput } from "@/app/services/laboratorio";
import {
    CATEGORIAS,
    NIVEIS,
    ORIGENS_REFERENCIA,
    type Categoria,
    type Nivel,
    type OrigemReferencia,
} from "@/app/libs/laboratorio";

type RefForm = {
    titulo: string;
    conteudo: string;
    autor: string;
    fonte: string;
    url: string;
    publicadoEm: string;
    consultadoEm: string;
    origem: OrigemReferencia;
    tipoMaterial: string;
};

function hoje() {
    // "2026-12-10" no fuso de São Paulo, formato do <input type="date">
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

function refVazia(): RefForm {
    return {
        titulo: "",
        conteudo: "",
        autor: "",
        fonte: "",
        url: "",
        publicadoEm: "",
        consultadoEm: "",
        origem: "original",
        tipoMaterial: "",
    };
}

const campo =
    "mt-2 block w-full rounded-lg border border-line bg-background px-4 py-2.5 text-[16px] leading-6 text-foreground placeholder:text-placeholder focus:border-lab focus:outline-none";

function Campo({
    label,
    dica,
    children,
}: {
    label: string;
    dica?: string;
    children: ReactNode;
}) {
    return (
        <label className="block">
            <span className="text-[14px] font-medium text-foreground">{label}</span>
            {dica && <span className="ml-2 text-[13px] text-muted">{dica}</span>}
            {children}
        </label>
    );
}

/** Cadastro manual de um exercício com as duas referências. */
export default function FormExercicio() {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [erro, setErro] = useState<string | null>(null);

    const [titulo, setTitulo] = useState("");
    const [tema, setTema] = useState("");
    const [questaoCentral, setQuestaoCentral] = useState("");
    const [contexto, setContexto] = useState("");
    const [objetivo, setObjetivo] = useState("");
    const [categoria, setCategoria] = useState<Categoria>("filosofia");
    const [nivel, setNivel] = useState<Nivel>("exploracao");
    const [refs, setRefs] = useState<[RefForm, RefForm]>([refVazia(), refVazia()]);

    function mudarRef(i: 0 | 1, parcial: Partial<RefForm>) {
        setRefs((atual) => {
            const copia: [RefForm, RefForm] = [atual[0], atual[1]];
            copia[i] = { ...copia[i], ...parcial };
            return copia;
        });
    }

    function enviar(e: React.FormEvent) {
        e.preventDefault();
        setErro(null);

        const referencias: NovaReferenciaInput[] = refs.map((r) => ({
            titulo: r.titulo,
            conteudo: r.conteudo,
            autor: r.autor,
            fonte: r.fonte,
            url: r.url,
            publicadoEm: r.publicadoEm,
            // meio-dia em São Paulo, para a data não "voltar um dia" ao converter
            consultadoEm: `${r.consultadoEm || hoje()}T12:00:00-03:00`,
            origem: r.origem,
            tipoMaterial: r.tipoMaterial,
        }));

        startTransition(async () => {
            const res = await api.laboratorio.criar({
                titulo,
                tema,
                questaoCentral,
                contexto,
                objetivo,
                categoria,
                nivel,
                referencias,
            });
            if (!res.ok) {
                setErro(res.error);
                return;
            }
            router.push(`/laboratorio/${res.id}`);
        });
    }

    return (
        <form onSubmit={enviar} className="mt-10 space-y-12">
            <fieldset className="space-y-6">
                <legend className="font-serif text-[28px] leading-9 text-foreground">Proposta</legend>

                <Campo label="Título">
                    <input required value={titulo} onChange={(e) => setTitulo(e.target.value)} className={campo} />
                </Campo>
                <Campo label="Tema">
                    <input required value={tema} onChange={(e) => setTema(e.target.value)} className={campo} />
                </Campo>

                <div className="grid gap-6 sm:grid-cols-2">
                    <Campo label="Categoria">
                        <select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)} className={campo}>
                            {Object.entries(CATEGORIAS).map(([valor, rotulo]) => (
                                <option key={valor} value={valor}>
                                    {rotulo}
                                </option>
                            ))}
                        </select>
                    </Campo>
                    <Campo label="Nível">
                        <select value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)} className={campo}>
                            {Object.entries(NIVEIS).map(([valor, rotulo]) => (
                                <option key={valor} value={valor}>
                                    {rotulo}
                                </option>
                            ))}
                        </select>
                    </Campo>
                </div>

                <Campo label="Questão central" dica="A pergunta que guia a reflexão">
                    <textarea required rows={2} value={questaoCentral} onChange={(e) => setQuestaoCentral(e.target.value)} className={campo} />
                </Campo>
                <Campo label="Contexto">
                    <textarea required rows={5} value={contexto} onChange={(e) => setContexto(e.target.value)} className={campo} />
                </Campo>
                <Campo label="Objetivo da reflexão" dica="Opcional">
                    <textarea rows={2} value={objetivo} onChange={(e) => setObjetivo(e.target.value)} className={campo} />
                </Campo>
            </fieldset>

            {([0, 1] as const).map((i) => {
                const r = refs[i];
                return (
                    <fieldset key={i} className="space-y-6 rounded-2xl bg-surface px-6 py-6">
                        <legend className="float-left mb-2 font-serif text-[28px] leading-9 text-foreground">
                            Texto de referência {i + 1}
                        </legend>

                        <Campo label="Título">
                            <input required value={r.titulo} onChange={(e) => mudarRef(i, { titulo: e.target.value })} className={`clear-left ${campo}`} />
                        </Campo>
                        <Campo label="Texto">
                            <textarea required rows={8} value={r.conteudo} onChange={(e) => mudarRef(i, { conteudo: e.target.value })} className={campo} />
                        </Campo>

                        <div role="radiogroup" aria-label={`Origem do texto ${i + 1}`} className="flex flex-wrap gap-x-6 gap-y-2">
                            {(Object.entries(ORIGENS_REFERENCIA) as [OrigemReferencia, string][]).map(([valor, rotulo]) => (
                                <label key={valor} className="flex items-center gap-2 text-[14px] text-foreground">
                                    <input
                                        type="radio"
                                        name={`origem-${i}`}
                                        value={valor}
                                        checked={r.origem === valor}
                                        onChange={() => mudarRef(i, { origem: valor })}
                                        className="accent-[color:var(--lab)]"
                                    />
                                    {rotulo}
                                </label>
                            ))}
                        </div>
                        {r.origem === "sintese" && (
                            <p className="text-[13px] leading-5 text-muted">
                                Uma síntese é escrita a partir da fonte e não é atribuída ao autor original.
                            </p>
                        )}

                        <div className="grid gap-6 sm:grid-cols-2">
                            <Campo label="Autor ou instituição" dica="Opcional">
                                <input value={r.autor} onChange={(e) => mudarRef(i, { autor: e.target.value })} className={campo} />
                            </Campo>
                            <Campo label="Fonte">
                                <input required value={r.fonte} onChange={(e) => mudarRef(i, { fonte: e.target.value })} placeholder="Revista, livro, site…" className={campo} />
                            </Campo>
                        </div>
                        <Campo label="URL da fonte" dica="Opcional">
                            <input type="url" value={r.url} onChange={(e) => mudarRef(i, { url: e.target.value })} placeholder="https://" className={campo} />
                        </Campo>
                        <div className="grid gap-6 sm:grid-cols-3">
                            <Campo label="Publicação" dica="Opcional">
                                <input value={r.publicadoEm} onChange={(e) => mudarRef(i, { publicadoEm: e.target.value })} placeholder="1784, 1998-01…" className={campo} />
                            </Campo>
                            <Campo label="Consultado em">
                                <input type="date" value={r.consultadoEm} onChange={(e) => mudarRef(i, { consultadoEm: e.target.value })} className={`${campo} [color-scheme:dark]`} />
                            </Campo>
                            <Campo label="Tipo de material" dica="Opcional">
                                <input value={r.tipoMaterial} onChange={(e) => mudarRef(i, { tipoMaterial: e.target.value })} placeholder="Artigo, ensaio…" className={campo} />
                            </Campo>
                        </div>
                    </fieldset>
                );
            })}

            <div className="flex flex-wrap items-center gap-4">
                <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex h-[41px] items-center rounded-full bg-foreground px-6 text-[14px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                >
                    {isPending ? "Salvando..." : "Salvar exercício"}
                </button>
                {erro && (
                    <p role="alert" className="text-[14px] text-red-400">
                        {erro}
                    </p>
                )}
            </div>
        </form>
    );
}
