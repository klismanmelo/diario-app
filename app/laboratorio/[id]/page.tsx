import { Suspense } from "react";
import { notFound } from "next/navigation";
import { exigirUsuario } from "@/app/libs/sessao";
import AppShell from "../../components/app-shell";
import Escrita from "../../components/laboratorio/escrita";
import ExercicioConcluido from "../../components/laboratorio/exercicio-concluido";
import { obterExercicio } from "@/app/services/laboratorio";

type PageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ concluido?: string | string[] }>;
};

async function ExercicioComDados({ params, searchParams }: PageProps) {
    const usuario = await exigirUsuario(); // sessão: só na hora da requisição
    const [{ id }, { concluido }] = await Promise.all([params, searchParams]);
    const exercicio = await obterExercicio(usuario.id, id);
    if (!exercicio) notFound();

    if (exercicio.status === "concluido") {
        return (
            <AppShell>
                <ExercicioConcluido exercicio={exercicio} acabouDeConcluir={concluido === "1"} />
            </AppShell>
        );
    }

    return <Escrita exercicio={exercicio} />;
}

export default function ExercicioPage(props: PageProps) {
    return (
        <Suspense fallback={<main className="min-h-screen bg-surface" />}>
            <ExercicioComDados params={props.params} searchParams={props.searchParams} />
        </Suspense>
    );
}
