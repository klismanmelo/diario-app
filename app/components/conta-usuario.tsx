"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/app/libs/auth-client";

/**
 * Nome de quem está logado e o botão "Sair". `compacto` é a versão do
 * cabeçalho do celular, só com o botão.
 */
export default function ContaUsuario({ compacto = false }: { compacto?: boolean }) {
    const router = useRouter();
    const { data: sessao } = authClient.useSession();
    const [saindo, setSaindo] = useState(false);

    async function sair() {
        setSaindo(true);
        await authClient.signOut();
        router.replace("/entrar");
        router.refresh();
    }

    const botao = (
        <button
            type="button"
            onClick={sair}
            disabled={saindo}
            className="rounded-lg px-3 py-1.5 text-[14px] font-medium text-muted transition-colors hover:bg-surface hover:text-foreground disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
            {saindo ? "Saindo…" : "Sair"}
        </button>
    );

    if (compacto) return botao;

    const nome = sessao?.user.name?.trim() || sessao?.user.email || "";

    return (
        <div className="mt-auto mb-6 flex items-center justify-between gap-2 border-t border-line px-1 pt-4">
            <div className="min-w-0">
                <p className="truncate text-[14px] font-medium text-foreground" title={nome}>
                    {nome || " "}
                </p>
                {sessao?.user.email && sessao.user.name && (
                    <p className="truncate text-[12px] text-muted" title={sessao.user.email}>
                        {sessao.user.email}
                    </p>
                )}
            </div>
            {botao}
        </div>
    );
}
