import type { ReactNode } from "react";

export type TipoId = "introspeccao" | "ideias" | "leituras" | "criatividade";

export type Tipo = {
    id: TipoId;
    titulo: string;
    descricao: string; // texto do card
    dica: string; // frase abaixo da data no editor
    placeholder: string; // texto guia do corpo no editor
    cor: string; // cor da categoria (CSS var definida no globals.css)
    icone: ReactNode;
};

function Icon({ children }: { children: ReactNode }) {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export const tipos: Tipo[] = [
    {
        id: "introspeccao",
        titulo: "Introspecção",
        descricao: "Diário pessoal. O que você viveu, sentiu e percebeu.",
        dica: "Sem julgamentos. Escreva como quem conversa consigo.",
        placeholder: "O que está ocupando seus pensamentos hoje?",
        cor: "var(--cat-introspeccao)",
        icone: (
            <Icon>
                <path d="M16.8 11.4A7.2 7.2 0 1 1 8.6 3.2a5.6 5.6 0 0 0 8.2 8.2Z" />
            </Icon>
        ),
    },
    {
        id: "ideias",
        titulo: "Ideias",
        descricao: "Pensamentos, argumentos e perguntas para desenvolver.",
        dica: "Comece pela ideia solta. A estrutura vem depois.",
        placeholder: "Qual ideia está pedindo para ser desenvolvida?",
        cor: "var(--cat-ideias)",
        icone: (
            <Icon>
                <path d="M10 2.5a5 5 0 0 0-3 9c.6.5 1 1.2 1 2h4c0-.8.4-1.5 1-2a5 5 0 0 0-3-9Z" />
                <path d="M8 16h4M8.8 17.8h2.4" />
            </Icon>
        ),
    },
    {
        id: "leituras",
        titulo: "Leituras",
        descricao: "Trechos, interpretações, concordâncias e discordâncias.",
        dica: "Cite o trecho e diga o que você pensa dele.",
        placeholder: "O que você leu e o que ficou com você?",
        cor: "var(--cat-leituras)",
        icone: (
            <Icon>
                <path d="M4.5 3h11v11.5l-1.5 1.5H6.5a2 2 0 0 1-2-2V3Z" />
                <path d="M8 6.5h4" />
            </Icon>
        ),
    },
    {
        id: "criatividade",
        titulo: "Criatividade",
        descricao: "Histórias, personagens, diálogos e cenários.",
        dica: "Deixe a história ir aonde quiser.",
        placeholder: "Quem é o primeiro personagem, ou qual é a primeira cena?",
        cor: "var(--cat-criatividade)",
        icone: (
            <Icon>
                <path d="M16.5 3.5C10.5 3.3 6.5 7 6.5 12l-2.5 4.5" />
                <path d="M6.5 12c4.2.5 9.2-1 10-8.5" />
                <path d="M8.8 9.6h3.4" />
            </Icon>
        ),
    },
];
export function tipoPorId(id: TipoId | null | undefined): Tipo | undefined {
    return id ? tipos.find((t) => t.id === id) : undefined;
}
