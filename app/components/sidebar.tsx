"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav-items";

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
                {navItems.map((item) => {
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
