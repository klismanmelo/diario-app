import Link from "next/link";
import AppShell from "../../components/app-shell";
import FormExercicio from "../../components/laboratorio/form-exercicio";

export default function NovoExercicioPage() {
    return (
        <AppShell>
            <div className="mx-auto w-full max-w-[793px] px-6 pb-16 pt-12 md:mx-0 md:pl-[72px] md:pr-8">
                <Link
                    href="/laboratorio"
                    className="inline-flex items-center gap-2 text-[15px] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lab"
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M10 3.5 5.5 8l4.5 4.5" />
                    </svg>
                    Laboratório
                </Link>
                <h1 className="mt-6 font-serif text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground md:text-[52px]">
                    Novo exercício
                </h1>
                <p className="mt-3 max-w-[560px] text-[16px] leading-[26px] text-muted">
                    Cadastre a proposta e os dois textos de referência. Use só fontes reais e
                    identificáveis.
                </p>

                <FormExercicio />
            </div>
        </AppShell>
    );
}
