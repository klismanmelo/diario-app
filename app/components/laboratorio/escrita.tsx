"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    finalizarExercicio,
    salvarRascunho,
    type ExercicioCompleto,
} from "@/app/actions/laboratorio";
import Proposta from "./proposta";
import Referencias from "./referencias";

/** Espera depois da última tecla antes de salvar no banco. */
const ATRASO_AUTOSAVE_MS = 1500;
/** Sem digitar por mais que isso, o tempo deixa de contar como escrita. */
const PAUSA_MAXIMA_MS = 60_000;

type Estado =
    | { tipo: "ocioso" }
    | { tipo: "salvando" }
    | { tipo: "salvo"; em: string }
    | { tipo: "erro"; mensagem: string };

const formatHora = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
});

function contarPalavras(texto: string) {
    const t = texto.trim();
    return t ? t.split(/\s+/).length : 0;
}

/**
 * Espaço de escrita do exercício: proposta no topo, referências num painel
 * lateral (abas) e o editor com salvamento automático no banco.
 */
export default function Escrita({ exercicio }: { exercicio: ExercicioCompleto }) {
    const router = useRouter();
    const [texto, setTexto] = useState(exercicio.resposta?.conteudo ?? "");
    const [estado, setEstado] = useState<Estado>(
        exercicio.resposta
            ? { tipo: "salvo", em: exercicio.resposta.atualizadoEm }
            : { tipo: "ocioso" },
    );
    const [painelAberto, setPainelAberto] = useState(true);
    const [focusMode, setFocusMode] = useState(false);
    const [confirmando, setConfirmando] = useState(false);
    const [finalizando, setFinalizando] = useState(false);
    const [erroFinal, setErroFinal] = useState<string | null>(null);

    const textoRef = useRef(texto);
    const salvoRef = useRef(texto); // último texto que o banco tem
    const salvandoRef = useRef(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const segundosRef = useRef(0); // tempo escrito ainda não enviado
    const ultimaTeclaRef = useRef(0);
    const areaRef = useRef<HTMLTextAreaElement>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    /** Aponta para o `salvar` atual, para reagendar um salvamento de dentro dele. */
    const salvarRef = useRef<() => void>(() => {});

    // Conta o tempo de escrita: segundos com a aba visível e alguma tecla no último minuto.
    useEffect(() => {
        const id = setInterval(() => {
            if (document.visibilityState !== "visible") return;
            if (Date.now() - ultimaTeclaRef.current > PAUSA_MAXIMA_MS) return;
            segundosRef.current += 1;
        }, 1000);
        return () => clearInterval(id);
    }, []);

    const salvar = useCallback(async () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        if (salvandoRef.current) return;
        const conteudo = textoRef.current;
        if (conteudo === salvoRef.current && segundosRef.current === 0) return;

        salvandoRef.current = true;
        const segundos = segundosRef.current;
        segundosRef.current = 0;
        setEstado({ tipo: "salvando" });

        const res = await salvarRascunho({ exercicioId: exercicio.id, conteudo, segundos });
        salvandoRef.current = false;

        if (!res.ok) {
            segundosRef.current += segundos; // tenta enviar de novo no próximo salvamento
            setEstado({ tipo: "erro", mensagem: res.error });
            return;
        }
        salvoRef.current = conteudo;
        setEstado({ tipo: "salvo", em: res.salvoEm });

        // Digitou enquanto salvava: agenda outro salvamento.
        if (textoRef.current !== conteudo) {
            timerRef.current = setTimeout(() => salvarRef.current(), ATRASO_AUTOSAVE_MS);
        }
    }, [exercicio.id]);

    useEffect(() => {
        salvarRef.current = () => void salvar();
    }, [salvar]);

    // Salva ao trocar de aba ou minimizar; avisa antes de fechar com texto não salvo.
    useEffect(() => {
        function aoEsconder() {
            if (document.visibilityState === "hidden") void salvar();
        }
        function antesDeSair(e: BeforeUnloadEvent) {
            if (textoRef.current === salvoRef.current) return;
            void salvar();
            e.preventDefault();
            e.returnValue = "";
        }
        document.addEventListener("visibilitychange", aoEsconder);
        window.addEventListener("beforeunload", antesDeSair);
        return () => {
            document.removeEventListener("visibilitychange", aoEsconder);
            window.removeEventListener("beforeunload", antesDeSair);
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [salvar]);

    // A área de texto cresce com o conteúdo.
    useEffect(() => {
        const el = areaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
    }, [texto]);

    function aoDigitar(valor: string) {
        setTexto(valor);
        textoRef.current = valor;
        ultimaTeclaRef.current = Date.now();
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(salvar, ATRASO_AUTOSAVE_MS);
    }

    function abrirConfirmacao() {
        setErroFinal(null);
        if (!texto.trim()) {
            setErroFinal("Escreva algo antes de finalizar.");
            return;
        }
        setConfirmando(true);
        dialogRef.current?.showModal();
    }

    function fecharConfirmacao() {
        dialogRef.current?.close();
        setConfirmando(false);
    }

    async function finalizar() {
        if (timerRef.current) clearTimeout(timerRef.current);
        setFinalizando(true);
        setErroFinal(null);
        const segundos = segundosRef.current;
        segundosRef.current = 0;

        const res = await finalizarExercicio({
            exercicioId: exercicio.id,
            conteudo: textoRef.current,
            segundos,
        });
        if (!res.ok) {
            segundosRef.current += segundos;
            setFinalizando(false);
            setErroFinal(res.error);
            fecharConfirmacao();
            return;
        }
        salvoRef.current = textoRef.current;
        fecharConfirmacao();
        router.push(`/laboratorio/${exercicio.id}?concluido=1`);
        router.refresh();
    }

    const palavras = contarPalavras(texto);
    const mostrarPainel = painelAberto && !focusMode;

    return (
        <main className="relative min-h-screen bg-surface">
            {/* ---------- Barra superior ---------- */}
            <header
                className={`sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-surface/95 px-6 py-4 backdrop-blur transition-opacity duration-300 ${focusMode ? "opacity-0 hover:opacity-100 focus-within:opacity-100" : "opacity-100"}`}
            >
                <div className="flex items-center gap-4">
                    <Link
                        href="/laboratorio"
                        onClick={() => void salvar()}
                        className="flex items-center gap-2 text-[15px] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M10 3.5 5.5 8l4.5 4.5" />
                        </svg>
                        Laboratório
                    </Link>
                    <StatusSalvamento estado={estado} />
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setPainelAberto((v) => !v)}
                        aria-pressed={painelAberto}
                        aria-controls="painel-referencias"
                        className="hidden h-10 rounded-full border border-line px-[19px] text-[14px] font-medium text-foreground transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab lg:block"
                    >
                        {painelAberto ? "Esconder referências" : "Mostrar referências"}
                    </button>
                    <button
                        type="button"
                        onClick={() => setFocusMode((v) => !v)}
                        aria-pressed={focusMode}
                        className="h-10 rounded-full border border-line px-[19px] text-[14px] font-medium text-foreground transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab"
                    >
                        Modo foco
                    </button>
                    <button
                        type="button"
                        onClick={abrirConfirmacao}
                        disabled={finalizando}
                        className="h-10 rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab"
                    >
                        {finalizando ? "Finalizando..." : "Finalizar"}
                    </button>
                </div>
            </header>

            <div className={`mx-auto flex w-full gap-12 px-6 pb-24 ${mostrarPainel ? "max-w-[1240px]" : "max-w-[720px]"}`}>
                {/* ---------- Proposta + editor ---------- */}
                <div className="min-w-0 flex-1 pt-8">
                    <div className={`transition-opacity duration-300 ${focusMode ? "opacity-40 hover:opacity-100" : ""}`}>
                        <Proposta exercicio={exercicio} compacta />
                    </div>

                    {/* No celular e em telas médias, as referências ficam aqui, recolhíveis. */}
                    {!focusMode && (
                        <details className="mt-6 rounded-xl border border-line px-5 py-4 lg:hidden">
                            <summary className="cursor-pointer text-[14px] font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab">
                                Textos de referência
                            </summary>
                            <div className="mt-4">
                                <Referencias referencias={exercicio.referencias} />
                            </div>
                        </details>
                    )}

                    <label htmlFor="texto-exercicio" className="sr-only">
                        Seu texto
                    </label>
                    <textarea
                        id="texto-exercicio"
                        ref={areaRef}
                        value={texto}
                        onChange={(e) => aoDigitar(e.target.value)}
                        placeholder="Escreva livremente. Não há estrutura obrigatória nem número mínimo de palavras."
                        spellCheck
                        lang="pt-BR"
                        autoCapitalize="sentences"
                        rows={12}
                        className="mt-10 block min-h-[60vh] w-full resize-none overflow-hidden bg-transparent font-serif text-[20px] leading-[1.6] text-foreground placeholder:text-placeholder focus:outline-none"
                    />

                    <p className="mt-6 text-[13px] text-muted">
                        {palavras} {palavras === 1 ? "palavra" : "palavras"}
                    </p>
                    {erroFinal && (
                        <p role="alert" className="mt-3 text-[14px] text-red-400">
                            {erroFinal}
                        </p>
                    )}
                </div>

                {/* ---------- Painel de referências (desktop) ---------- */}
                {mostrarPainel && (
                    <aside
                        id="painel-referencias"
                        aria-label="Textos de referência"
                        className="sticky top-[76px] hidden max-h-[calc(100vh-96px)] w-[420px] shrink-0 self-start overflow-y-auto rounded-2xl bg-background px-7 py-6 lg:block"
                    >
                        <Referencias referencias={exercicio.referencias} />
                    </aside>
                )}
            </div>

            {/* ---------- Confirmação de finalizar ---------- */}
            <dialog
                ref={dialogRef}
                onClose={() => setConfirmando(false)}
                aria-labelledby="confirmar-titulo"
                className="m-auto w-[min(440px,calc(100%-48px))] rounded-2xl border border-line bg-background p-7 text-foreground backdrop:bg-black/60"
            >
                {confirmando && (
                    <>
                        <h2 id="confirmar-titulo" className="font-serif text-[26px] leading-8">
                            Finalizar o exercício?
                        </h2>
                        <p className="mt-3 text-[15px] leading-6 text-muted">
                            O texto, a proposta e as referências ficam guardados no seu histórico.
                            Depois de finalizado, o texto não pode mais ser editado.
                        </p>
                        <div className="mt-7 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={fecharConfirmacao}
                                disabled={finalizando}
                                className="h-10 rounded-full border border-line px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab"
                            >
                                Continuar escrevendo
                            </button>
                            <button
                                type="button"
                                onClick={finalizar}
                                disabled={finalizando}
                                className="h-10 rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab"
                            >
                                {finalizando ? "Finalizando..." : "Finalizar"}
                            </button>
                        </div>
                    </>
                )}
            </dialog>
        </main>
    );
}

function StatusSalvamento({ estado }: { estado: Estado }) {
    let texto = "";
    let classe = "text-muted";
    if (estado.tipo === "salvando") texto = "Salvando...";
    if (estado.tipo === "salvo") texto = `Salvo às ${formatHora.format(new Date(estado.em))}`;
    if (estado.tipo === "erro") {
        texto = estado.mensagem;
        classe = "text-red-400";
    }

    return (
        <span role="status" aria-live="polite" className={`text-[13px] ${classe}`}>
            {texto}
        </span>
    );
}
