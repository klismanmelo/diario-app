"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav-items";

/** Cabeçalho + barra de navegação inferior, só no celular (a sidebar aparece a partir de md). */
export default function MobileNav() {
    const pathname = usePathname();

    return (
        <>
            <header className="sticky top-0 z-20 flex h-14 items-center border-b border-line bg-background/95 px-6 backdrop-blur md:hidden">
                <Link
                    href="/bemvindo"
                    className="font-serif text-[24px] italic leading-8 tracking-[-0.01em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                    Marginália
                </Link>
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
                            ? "bg-foreground text-background"
                            : active
                                ? "bg-surface text-foreground"
                                : "text-muted hover:bg-surface hover:text-foreground";

                        return (
                            <li key={item.href} className="flex-1">
                                <Link
                                    href={item.href}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[12px] font-medium leading-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone}`}
                                >
                                    {item.icon}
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
