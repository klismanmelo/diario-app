import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AppShell from "../../components/app-shell";
import Escrita from "../../components/laboratorio/escrita";
import ExercicioConcluido from "../../components/laboratorio/exercicio-concluido";
import { obterExercicio } from "@/app/actions/laboratorio";

type PageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ concluido?: string | string[] }>;
};

async function ExercicioComDados({ params, searchParams }: PageProps) {
    await connection();
    const [{ id }, { concluido }] = await Promise.all([params, searchParams]);
    const exercicio = await obterExercicio(id);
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
