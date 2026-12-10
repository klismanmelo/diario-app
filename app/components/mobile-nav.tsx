"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import ContaUsuario from "./conta-usuario";
import { navItems } from "./nav-items";
import { useCorDestaque } from "../libs/cor-destaque";

/** Cabeçalho + barra de navegação inferior, só no celular (a sidebar aparece a partir de md). */
export default function MobileNav() {
    const pathname = usePathname();
    const corDestaque = useCorDestaque(pathname);

    return (
        <>
            <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-background/95 px-6 backdrop-blur md:hidden">
                <Link
                    href="/bemvindo"
                    className="font-serif text-[24px] italic leading-8 tracking-[-0.01em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                    Marginália
                </Link>
                <ContaUsuario compacto />
            </header>

            <nav
                aria-label="Principal"
                className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-background/95 px-4 pb-[max(env(safe-area-inset-bottom),10px)] pt-2.5 backdrop-blur md:hidden"
            >
                <ul className="mx-auto flex max-w-[420px] items-center justify-between gap-2">
                    {navItems.map((item) => {
                        const active = item.isActive(pathname);
                        const primary = item.variant === "primary";

                        const tone = primary
                            ? active
                                ? "bg-foreground text-background ring-2 ring-[color:var(--cor)] ring-offset-2 ring-offset-background"
                                : "bg-foreground/90 text-background"
                            : active
                                ? "bg-surface font-semibold text-foreground"
                                : "text-muted hover:text-foreground";

                        return (
                            <li key={item.href} className="flex-1">
                                <Link
                                    href={item.href}
                                    aria-current={active ? "page" : undefined}
                                    style={{ "--cor": corDestaque } as CSSProperties}
                                    className={`relative flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[12px] font-medium leading-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone}`}
                                >
                                    {active && !primary && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute -top-2.5 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-b-full bg-[color:var(--cor)]"
                                        />
                                    )}
                                    <span className={`flex shrink-0 ${active && !primary ? "text-[color:var(--cor)]" : ""}`}>
                                        {item.icon}
                                    </span>
                                    <span>{item.shortLabel}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </>
    );
}
