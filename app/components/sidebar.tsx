"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import ContaUsuario from "./conta-usuario";
import { navItems } from "./nav-items";
import { useCorDestaque } from "../libs/cor-destaque";

export default function Sidebar() {
    const pathname = usePathname();
    const corDestaque = useCorDestaque(pathname);

    return (
        <aside className="sticky top-0 hidden h-screen w-[226px] shrink-0 flex-col border-r border-line bg-background px-[18px] pt-8 md:flex">
            <Link
                href="/bemvindo"
                className="mb-10 block px-px font-serif text-[29px] italic leading-9 tracking-[-0.01em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
                Marginália
            </Link>

            <nav aria-label="Principal" className="flex flex-col gap-4">
                {navItems.map((item) => {
                    const active = item.isActive(pathname);
                    const primary = item.variant === "primary";

                    const tone = primary
                        ? active
                            ? "bg-foreground text-background ring-2 ring-[color:var(--cor)] ring-offset-2 ring-offset-background"
                            : "bg-foreground/90 text-background hover:bg-foreground"
                        : active
                            ? "bg-surface font-semibold text-foreground"
                            : "text-muted hover:bg-surface/60 hover:text-foreground";

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            style={{ "--cor": corDestaque } as CSSProperties}
                            className={`relative flex items-center gap-3.5 rounded-lg px-3.5 py-2.5 text-[16px] font-medium leading-[26px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone}`}
                        >
                            {active && !primary && (
                                <span
                                    aria-hidden="true"
                                    className="absolute inset-y-2 -left-[18px] w-[3px] rounded-r-full bg-[color:var(--cor)]"
                                />
                            )}
                            <span className={`flex shrink-0 ${active && !primary ? "text-[color:var(--cor)]" : ""}`}>
                                {item.icon}
                            </span>
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <ContaUsuario />
        </aside>
    );
}
