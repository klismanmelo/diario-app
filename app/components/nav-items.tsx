import type { ReactNode } from "react";

export type NavItem = {
    href: string;
    label: string;
    /** Rótulo curto para a barra inferior do celular */
    shortLabel: string;
    icon: ReactNode;
    /** "primary" = botão claro preenchido (Escrever) */
    variant?: "default" | "primary";
    isActive: (pathname: string) => boolean;
};

const iconProps = {
    width: 16,
    height: 16,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "shrink-0",
};

export const navItems: NavItem[] = [
    {
        href: "/bemvindo",
        label: "Início",
        shortLabel: "Início",
        isActive: (p) => p === "/bemvindo" || p === "/",
        icon: (
            <svg {...iconProps}>
                <path d="M2.5 7 8 2.5 13.5 7v6a.8.8 0 0 1-.8.8H3.3a.8.8 0 0 1-.8-.8V7Z" />
                <path d="M6.2 13.8V9h3.6v4.8" />
            </svg>
        ),
    },
    {
        href: "/pagina",
        label: "Pagina",
        shortLabel: "Escrever",
        isActive: (p) => p.startsWith("/pagina"),
        icon: (
            <svg {...iconProps}>
                <path d="m10.5 3 2.5 2.5L5.5 13 2.5 13.5 3 10.5 10.5 3Z" />
            </svg>
        ),
    },
    {
        href: "/anotacoes",
        label: "Minhas anotações",
        shortLabel: "Anotações",
        isActive: (p) => p.startsWith("/anotacoes"),
        icon: (
            <svg {...iconProps}>
                <rect x="3" y="2.5" width="10" height="11" rx="1.5" />
                <path d="M3 9h10" />
                <path d="M6 11.2h4" />
            </svg>
        ),
    },
    {
        href: "/laboratorio",
        label: "Laboratório",
        shortLabel: "Laboratório",
        isActive: (p) => p.startsWith("/laboratorio"),
        icon: (
            <svg {...iconProps}>
                <path d="M6 2.5h4" />
                <path d="M6.8 2.5v4L3 12.6a.8.8 0 0 0 .7 1.2h8.6a.8.8 0 0 0 .7-1.2L9.2 6.5v-4" />
                <path d="M4.6 10h6.8" />
            </svg>
        ),
    },
];
