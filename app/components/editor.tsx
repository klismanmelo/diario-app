"use client";

import { useEffect, useRef, useState, useTransition, type CSSProperties } from "react";
import { atualizarEntrada, salvarEntrada } from "@/app/actions/createEntry";
import type { Tipo } from "./tipos";
import { tipoDoTitulo } from "../libs/tipos-pensamento";
import { useClientValue } from "../libs/local-store";
import {
    apagarRascunho,
    chaveNota,
    chaveNova,
    gravarRascunho,
    lerRascunho,
} from "../libs/rascunho";

/** Anotação já salva, aberta para edição */
export type NotaEditavel = {
    id: string;
    titulo: string;
    conteudo: string;
    data: string;
};

type EditorProps = {
    tipo: Tipo;
    nota?: NotaEditavel;
    onVoltar: () => void;
    /** Chamado depois que a anotação foi salva no banco */
    onSalvo: (id: string) => void;
};

function formatToday() {
    return new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date());
}

function escreverTexto(el: HTMLElement | null, texto: string) {
    if (el) el.innerText = texto;
}

export default function Editor({ tipo, nota, onVoltar, onSalvo }: EditorProps) {
    const [focusMode, setFocusMode] = useState(false);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const avisoRef = useRef<HTMLDivElement>(null);
    /** Há texto que ainda não foi salvo no banco */
    const sujoRef = useRef(false);
    const [isPending, startTransition] = useTransition();
    const [erro, setErro] = useState<string | null>(null);
    const [salvo, setSalvo] = useState(false);

    // new Date() só no navegador (evita erro no prerender/hidratação)
    const today = useClientValue(formatToday, "");
    const data = nota?.data ?? today;

    const chave = nota ? chaveNota(nota.id) : chaveNova(tipo.id);

    // Carrega o conteúdo inicial: rascunho deste navegador ou a anotação salva
    useEffect(() => {
        const rascunho = lerRascunho(chave);
        const titulo = rascunho?.titulo ?? nota?.titulo ?? "";
        const conteudo = rascunho?.conteudo ?? nota?.conteudo ?? "";
        escreverTexto(titleRef.current, titulo);
        escreverTexto(bodyRef.current, conteudo);

        const diferente =
            rascunho !== null &&
            (rascunho.titulo !== (nota?.titulo ?? "") ||
                rascunho.conteudo !== (nota?.conteudo ?? ""));
        sujoRef.current = diferente;
        if (avisoRef.current) avisoRef.current.hidden = !diferente;
        if (rascunho && !diferente) apagarRascunho(chave);
    }, [chave, nota?.titulo, nota?.conteudo]);

    // Avisa antes de fechar/recarregar a aba com texto não salvo
    useEffect(() => {
        function handleBeforeUnload(e: BeforeUnloadEvent) {
            if (!sujoRef.current) return;
            e.preventDefault();
            e.returnValue = "";
        }
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, []);

    function handleInput() {
        const titulo = titleRef.current?.innerText ?? "";
        const conteudo = bodyRef.current?.innerText ?? "";
        const igualAoSalvo =
            titulo.trim() === (nota?.titulo ?? "").trim() &&
            conteudo.trim() === (nota?.conteudo ?? "").trim();

        sujoRef.current = !igualAoSalvo;
        if (igualAoSalvo) apagarRascunho(chave);
        else gravarRascunho(chave, titulo, conteudo);
        if (salvo) setSalvo(false);
    }

    function handleDescartar() {
        apagarRascunho(chave);
        escreverTexto(titleRef.current, nota?.titulo ?? "");
        escreverTexto(bodyRef.current, nota?.conteudo ?? "");
        sujoRef.current = false;
        if (avisoRef.current) avisoRef.current.hidden = true;
    }

    function handleFinalizar() {
        const titulo = titleRef.current?.innerText ?? "";
        const conteudo = bodyRef.current?.innerText ?? "";

        setErro(null);
        startTransition(async () => {
            const res = nota
                ? await atualizarEntrada({ id: nota.id, titulo, conteudo })
                : await salvarEntrada({
                    titulo,
                    conteudo,
                    tipo: tipoDoTitulo(tipo.titulo),
                });
            if (!res.ok) {
                setErro(res.error);
                return;
            }
            apagarRascunho(chave);
            sujoRef.current = false;
            setSalvo(true);
            onSalvo(res.id);
        });
    }

    return (
        <main
            style={{ "--cor": tipo.cor } as CSSProperties}
            className="relative min-h-screen bg-surface"
        >
            {/* ---------- Barra superior ---------- */}
            <header
                className={`flex flex-wrap items-center justify-between gap-3 px-6 pt-5 transition-opacity duration-300 ${focusMode ? "opacity-0 hover:opacity-100" : "opacity-100"
                    }`}
            >
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onVoltar}
                        className="flex items-center gap-2 text-[15px] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cor)]"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M10 3.5 5.5 8l4.5 4.5" />
                        </svg>
                        Voltar
                    </button>

                    <span className="flex items-center gap-2 text-[14px] font-medium text-[color:var(--cor)]">
                        <span
                            className="size-2 rounded-full bg-[color:var(--cor)]"
                            aria-hidden="true"
                        />
                        {tipo.titulo}
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setFocusMode((v) => !v)}
                        aria-pressed={focusMode}
                        className="h-10 rounded-full border border-line px-[19px] text-[14px] font-medium text-foreground transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cor)]"
                    >
                        Modo foco
                    </button>
                    <button
                        type="button"
                        onClick={handleFinalizar}
                        disabled={isPending}
                        className="h-10 rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cor)]"
                    >
                        {isPending ? "Salvando..." : salvo ? "Salvo" : "Finalizar"}
                    </button>
                </div>
            </header>

            {/* ---------- Editor ---------- */}
            <section className="mx-auto mt-[58px] w-full max-w-[624px] px-6 sm:px-0">
                <div
                    ref={avisoRef}
                    hidden
                    role="status"
                    className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border-l-[5px] border-[color:var(--cor)] bg-background px-5 py-3 text-[14px] text-muted"
                >
                    <span>Recuperamos um rascunho que não tinha sido finalizado.</span>
                    <button
                        type="button"
                        onClick={handleDescartar}
                        className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cor)]"
                    >
                        Descartar rascunho
                    </button>
                </div>

                <h1
                    ref={titleRef}
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    aria-label="Título"
                    onInput={handleInput}
                    data-placeholder="Título"
                    className="editable font-serif text-[44px] font-medium leading-[1.15] tracking-[-0.01em] text-foreground"
                />

                <div className="mt-[22px] space-y-[2px]">
                    <p className="min-h-[22px] text-[14px] leading-[22px] text-muted">
                        {data}
                    </p>
                    <p className="font-serif text-[16px] italic leading-[22px] text-[color:var(--cor)]">
                        {tipo.dica}
                    </p>
                </div>

                <div
                    ref={bodyRef}
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    aria-multiline="true"
                    aria-label="Texto"
                    onInput={handleInput}
                    data-placeholder={tipo.placeholder}
                    spellCheck={true}
                    autoCapitalize="sentences"
                    autoCorrect="on"
                    lang="pt-BR"
                    className="editable mt-[38px] min-h-[60vh] font-serif text-[20px] leading-[1.6] text-foreground"
                />

                {erro && (
                    <p role="alert" className="mt-4 text-[14px] text-red-400">
                        {erro}
                    </p>
                )}
                <p aria-live="polite" className="sr-only">
                    {salvo ? "Anotação salva." : ""}
                </p>
            </section>

            {/* Detalhe da borda inferior (barra de ferramentas parcialmente visível) */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 bottom-0 mx-auto h-4 w-[270px] rounded-t-2xl border border-b-0 border-line"
            />
        </main>
    );
}