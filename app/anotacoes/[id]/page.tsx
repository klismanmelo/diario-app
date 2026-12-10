import { Suspense } from "react";
import { notFound } from "next/navigation";
import { exigirUsuario } from "@/app/libs/sessao";
import EditarNota from "../../components/editar-nota";
import { obterEntrada } from "@/app/services/anotacoes";

type PageProps = {
    params: Promise<{ id: string }>;
};

async function NotaComDados({ params }: PageProps) {
    const usuario = await exigirUsuario(); // sessão: só na hora da requisição
    const { id } = await params;
    const nota = await obterEntrada(usuario.id, id);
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
