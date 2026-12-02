"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Stats = {
    registros: number;
    dias: number;
    palavras: number;
};

type LastNote = {
    id: string;
    tipo: string;
    data: string;
    titulo: string;
    trecho: string;
};

type WelcomeProps = {
    stats?: Stats;
    lastNote?: LastNote | null;
};

const defaultStats: Stats = { registros: 4, dias: 4, palavras: 156 };

const defaultLastNote: LastNote = {
    id: "1",
    tipo: "Introspecção",
    data: "30 de novembro de 2026",
    titulo: "Uma manhã sem pressa",
    trecho:
        "Acordei antes do despertador e, pela primeira vez em semanas, não alcancei o telefone. Fiquei olhando a luz mudar de lugar na parede. Percebi que o cansaço que carrego não…",
};

const NAME_KEY = "marginalia:nome";

function getGreeting(date = new Date()) {
    const h = date.getHours();
    if (h >= 5 && h < 12) return "Bom dia";
    if (h >= 12 && h < 18) return "Boa tarde";
    return "Boa noite";
}

export default function Welcome({
    stats = defaultStats,
    lastNote = defaultLastNote,
}: WelcomeProps) {
    const [greeting, setGreeting] = useState("Olá");
    const [name, setName] = useState("");

    // Saudação e nome só no cliente, para evitar erro de hidratação
    useEffect(() => {
        setGreeting(getGreeting());
        try {
            setName(localStorage.getItem(NAME_KEY) ?? "");
        } catch {
            /* storage indisponível */
        }
    }, []);

    function handleName(value: string) {
        setName(value);
        try {
            localStorage.setItem(NAME_KEY, value);
        } catch {
            /* storage indisponível */
        }
    }

    const trimmed = name.trim();

    const statItems = [
        { valor: stats.registros, label: "registros" },
        { valor: stats.dias, label: "dias em que escreveu" },
        { valor: stats.palavras, label: "palavras" },
    ];

    return (
        <div className="mx-auto w-full max-w-[793px] px-6 pb-16 pt-12 md:mx-0 md:pl-[72px] md:pr-8">
            {/* ---------- Saudação ---------- */}
            <h1 className="font-serif text-[64px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground">
                {greeting}
                {trimmed ? `, ${trimmed}` : ""}.
            </h1>

            <input
                type="text"
                value={name}
                onChange={(e) => handleName(e.target.value)}
                placeholder="Como devo te chamar?"
                aria-label="Como devo te chamar?"
                maxLength={40}
                className="mt-5 block w-[221px] border-b border-line bg-transparent pb-2.5 text-[16px] text-foreground placeholder:text-placeholder focus:border-accent focus:outline-none"
            />

            {/* ---------- Citação ---------- */}
            <blockquote className="mt-10 max-w-[540px] border-l-2 border-line pl-5 font-serif text-[24px] italic leading-9 text-foreground">
                “Nem toda dúvida precisa de resposta hoje. Algumas só precisam de
                espaço.”
            </blockquote>

            <p className="mt-5 max-w-[490px] text-[16px] leading-[25px] text-muted">
                Reserve alguns minutos para você. Sem meta, sem pressa, sem ninguém
                lendo.
            </p>

            {/* ---------- CTA ---------- */}
            <Link
                href="/pagina"
                className="mt-10 inline-flex h-[53px] items-center rounded-full bg-foreground px-7 text-[16px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
                Começar a escrever
            </Link>

            {/* ---------- Estatísticas ---------- */}
            <dl className="mt-[60px] flex flex-wrap gap-x-12 gap-y-6">
                {statItems.map((s) => (
                    <div key={s.label}>
                        <dd className="font-serif text-[42px] leading-[1.1] text-foreground">
                            {s.valor}
                        </dd>
                        <dt className="mt-1 text-[14px] text-muted">{s.label}</dt>
                    </div>
                ))}
            </dl>

            {/* ---------- Continue de onde parou ---------- */}
            {lastNote && (
                <section className="mt-[42px]" aria-labelledby="continue-titulo">
                    <h2
                        id="continue-titulo"
                        className="text-[14px] font-medium text-muted"
                    >
                        Continue de onde parou
                    </h2>

                    <Link
                        href={`/escrever?nota=${lastNote.id}`}
                        className="mt-[11px] block rounded-xl border-l-[5px] border-accent bg-surface py-[18px] pl-6 pr-8 transition-colors hover:bg-[#1e242e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <p className="text-[13px] leading-5 text-muted">
                            {lastNote.tipo}, {lastNote.data}
                        </p>
                        <h3 className="mt-1 font-serif text-[24px] leading-8 text-foreground">
                            {lastNote.titulo}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-[16px] leading-[26px] text-muted">
                            {lastNote.trecho}
                        </p>
                    </Link>

                    <Link
                        href="/anotacoes"
                        className="mt-5 inline-flex h-[41px] items-center rounded-full border border-line px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        Ver todas as anotações
                    </Link>
                </section>
            )}
        </div>
    );
}