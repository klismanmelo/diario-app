"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavItem = {
    href: string;
    label: string;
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

const items: NavItem[] = [
    {
        href: "/bemvindo",
        label: "Início",
        isActive: (p) => p === "/bemvindo",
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
        variant: "primary",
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
        isActive: (p) => p.startsWith("/anotacoes"),
        icon: (
            <svg {...iconProps}>
                <rect x="3" y="2.5" width="10" height="11" rx="1.5" />
                <path d="M3 9h10" />
                <path d="M6 11.2h4" />
            </svg>
        ),
    },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sticky top-0 hidden h-screen w-[226px] shrink-0 flex-col border-r border-line bg-background px-[18px] pt-8 md:flex">
            <Link
                href="/bemvindo"
                className="mb-10 block px-px font-serif text-[29px] italic leading-9 tracking-[-0.01em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
                Marginália
            </Link>

            <nav aria-label="Principal" className="flex flex-col gap-4">
                {items.map((item) => {
                    const active = item.isActive(pathname);
                    const primary = item.variant === "primary";

                    const tone = primary
                        ? "bg-foreground text-background"
                        : active
                            ? "bg-surface text-foreground"
                            : "text-muted hover:bg-surface hover:text-foreground";

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center gap-3.5 rounded-lg px-3.5 py-2.5 text-[16px] font-medium leading-[26px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone}`}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}