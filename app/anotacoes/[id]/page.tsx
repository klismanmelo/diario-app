import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import EditarNota from "../../components/editar-nota";
import { obterEntrada } from "@/app/actions/listEntry";

type PageProps = {
    params: Promise<{ id: string }>;
};

async function NotaComDados({ params }: PageProps) {
    await connection();
    const { id } = await params;
    const nota = await obterEntrada(id);
    if (!nota) notFound();

    return <EditarNota nota={nota} />;
}

export default function NotaPage(props: PageProps) {
    return (
        <Suspense fallback={<main className="min-h-screen bg-surface" />}>
            <NotaComDados params={props.params} />
        </Suspense>
    );
}
