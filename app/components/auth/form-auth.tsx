"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { authClient } from "@/app/libs/auth-client";

type Modo = "entrar" | "cadastro";

const TEXTOS = {
    entrar: {
        titulo: "Entrar",
        subtitulo: "Que bom te ver de novo.",
        botao: "Entrar",
        carregando: "Entrando…",
        troca: { pergunta: "Ainda não tem conta?", link: "Criar conta", href: "/cadastro" },
    },
    cadastro: {
        titulo: "Criar conta",
        subtitulo: "Um lugar só seu para escrever sem julgamentos.",
        botao: "Criar conta",
        carregando: "Criando conta…",
        troca: { pergunta: "Já tem conta?", link: "Entrar", href: "/entrar" },
    },
} as const;

const MIN_SENHA = 8;

/** Para onde ir depois do login: só caminhos do próprio app ("/algo", nunca "//site"). */
function destino(): string {
    const volta = new URLSearchParams(window.location.search).get("volta");
    return volta && volta.startsWith("/") && !volta.startsWith("//") ? volta : "/bemvindo";
}

/** Traduz os erros do Better Auth para mensagens da tela. */
function mensagemDeErro(
    modo: Modo,
    e: { code?: string; status?: number; message?: string },
): string {
    if (e.status === 429) return "Muitas tentativas. Espere um minuto e tente de novo.";
    switch (e.code) {
        case "INVALID_EMAIL_OR_PASSWORD":
            return "Email ou senha incorretos.";
        case "USER_ALREADY_EXISTS":
        case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
            return "Já existe uma conta com esse email. Tente entrar.";
        case "INVALID_EMAIL":
            return "Esse email não parece válido.";
        case "PASSWORD_TOO_SHORT":
            return `A senha precisa ter pelo menos ${MIN_SENHA} caracteres.`;
        case "PASSWORD_TOO_LONG":
            return "Essa senha é longa demais.";
    }
    return modo === "entrar"
        ? "Não foi possível entrar. Tente novamente."
        : "Não foi possível criar a conta. Tente novamente.";
}

const campo =
    "mt-2 h-12 w-full rounded-lg border border-line bg-surface px-4 text-[16px] text-foreground placeholder:text-placeholder transition-colors focus:border-accent focus:outline-none";
const rotulo = "text-[14px] font-medium text-foreground";

export default function FormAuth({ modo }: { modo: Modo }) {
    const t = TEXTOS[modo];
    const router = useRouter();
    const [erro, setErro] = useState<string | null>(null);
    const [pendente, startTransition] = useTransition();

    // onSubmit (e não <form action>): o React limpa o formulário depois de uma
    // action, e a pessoa perderia o email digitado quando a senha está errada.
    function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const form = new FormData(evento.currentTarget);
        const nome = String(form.get("nome") ?? "").trim();
        const email = String(form.get("email") ?? "").trim();
        const senha = String(form.get("senha") ?? "");

        if (modo === "cadastro" && !nome) return setErro("Diga como podemos te chamar.");
        if (modo === "cadastro" && senha.length < MIN_SENHA) {
            return setErro(`A senha precisa ter pelo menos ${MIN_SENHA} caracteres.`);
        }

        setErro(null);
        startTransition(async () => {
            const { error } =
                modo === "entrar"
                    ? await authClient.signIn.email({ email, password: senha })
                    : await authClient.signUp.email({ name: nome, email, password: senha });

            if (error) {
                setErro(mensagemDeErro(modo, error));
                return;
            }
            router.replace(destino());
            router.refresh();
        });
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
            <div className="w-full max-w-[400px]">
                <p className="font-serif text-[29px] italic leading-9 tracking-[-0.01em] text-foreground">
                    Marginália
                </p>

                <h1 className="mt-10 font-serif text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground">
                    {t.titulo}
                </h1>
                <p className="mt-3 text-[16px] leading-[26px] text-muted">{t.subtitulo}</p>

                <form onSubmit={enviar} className="mt-8 space-y-5">
                    {modo === "cadastro" && (
                        <label className="block">
                            <span className={rotulo}>Nome</span>
                            <input
                                name="nome"
                                type="text"
                                autoComplete="name"
                                required
                                maxLength={100}
                                placeholder="Como quer ser chamado"
                                className={campo}
                            />
                        </label>
                    )}

                    <label className="block">
                        <span className={rotulo}>Email</span>
                        <input
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            placeholder="voce@exemplo.com"
                            className={campo}
                        />
                    </label>

                    <label className="block">
                        <span className={rotulo}>Senha</span>
                        <input
                            name="senha"
                            type="password"
                            autoComplete={modo === "entrar" ? "current-password" : "new-password"}
                            required
                            minLength={modo === "cadastro" ? MIN_SENHA : undefined}
                            maxLength={128}
                            className={campo}
                        />
                        {modo === "cadastro" && (
                            <span className="mt-2 block text-[13px] text-muted">
                                Pelo menos {MIN_SENHA} caracteres.
                            </span>
                        )}
                    </label>

                    {erro && (
                        <p role="alert" className="rounded-lg bg-surface px-4 py-3 text-[14px] leading-[22px] text-accent">
                            {erro}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={pendente}
                        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-foreground text-[15px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                    >
                        {pendente ? t.carregando : t.botao}
                    </button>
                </form>

                <p className="mt-8 text-[15px] text-muted">
                    {t.troca.pergunta}{" "}
                    <Link
                        href={t.troca.href}
                        className="font-medium text-foreground underline decoration-line underline-offset-4 hover:decoration-foreground"
                    >
                        {t.troca.link}
                    </Link>
                </p>
            </div>
        </main>
    );
}
