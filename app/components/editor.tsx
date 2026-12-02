"use client";

import { useEffect, useRef, useState, useTransition, type CSSProperties } from "react";
import { salvarEntrada } from "@/app/actions/createEntry";
import type { Tipo } from "./tipos";
import { tipoDoTitulo, TipoPensamento } from "../libs/tipos-pensamento";

type EditorProps = {
    tipo: Tipo;
    onVoltar: () => void;
};

function formatToday() {
    return new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date());
}

export default function Editor({ tipo, onVoltar }: EditorProps) {
    const [focusMode, setFocusMode] = useState(false);
    const [today, setToday] = useState("");
    const titleRef = useRef<HTMLHeadingElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const [isPending, startTransition] = useTransition();
    const [erro, setErro] = useState<string | null>(null);

    // new Date() só no navegador, depois da hidratação (evita erro no prerender)
    useEffect(() => {
        setToday(formatToday());
    }, []);

    function handleVoltar() {
        const temTexto = Boolean(
            titleRef.current?.textContent?.trim() ||
            bodyRef.current?.textContent?.trim(),
        );
        if (
            temTexto &&
            !window.confirm(
                "Voltar sem finalizar? O que você escreveu aqui será perdido.",
            )
        ) {
            return;
        }
        onVoltar();
    }

    function handleFinalizar() {
        const titulo = titleRef.current?.innerText ?? "";
        const conteudo = bodyRef.current?.innerText ?? "";

        setErro(null);
        startTransition(async () => {
            const res = await salvarEntrada({
                titulo,
                conteudo,
                tipo: tipoDoTitulo(tipo.titulo),
            });
            if (!res.ok) {
                setErro(res.error);
                return;
            }
            onVoltar(); // já salvou, então sem o confirm de "perder o texto"
        });
    }

    return (
        <main
            style={{ "--cor": tipo.cor } as CSSProperties}
            className="relative min-h-screen bg-surface"
        >
            {/* ---------- Barra superior ---------- */}
            <header
                className={`flex items-center justify-between px-6 pt-5 transition-opacity duration-300 ${focusMode ? "opacity-0 hover:opacity-100" : "opacity-100"
                    }`}
            >
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={handleVoltar}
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
                        {isPending ? "Salvando..." : "Finalizar"}
                    </button>
                </div>
            </header>

            {/* ---------- Editor ---------- */}
            <section className="mx-auto mt-[58px] w-full max-w-[624px] px-6 sm:px-0">
                <h1
                    ref={titleRef}
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    aria-label="Título"
                    data-placeholder="Título"
                    className="editable font-serif text-[44px] font-medium leading-[1.15] tracking-[-0.01em] text-foreground"
                />

                <div className="mt-[22px] space-y-[2px]">
                    <p className="min-h-[22px] text-[14px] leading-[22px] text-muted">
                        {today}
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
            </section>

            {/* Detalhe da borda inferior (barra de ferramentas parcialmente visível) */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 bottom-0 mx-auto h-4 w-[270px] rounded-t-2xl border border-b-0 border-line"
            />
        </main>
    );
}