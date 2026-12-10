"use client";

import { useRouter } from "next/navigation";
import type { NotaCompleta } from "@/app/services/anotacoes";
import Editor from "./editor";
import { tipoPorId, type Tipo } from "./tipos";

/** Usado quando a anotação não tem categoria (entradas antigas). */
const tipoSemCategoria: Tipo = {
    id: "introspeccao",
    titulo: "Anotação",
    descricao: "",
    dica: "Continue de onde parou.",
    placeholder: "Escreva aqui.",
    cor: "var(--accent)",
    icone: null,
};

export default function EditarNota({ nota }: { nota: NotaCompleta }) {
    const router = useRouter();
    const tipo = tipoPorId(nota.tipoId) ?? tipoSemCategoria;

    return (
        <Editor
            tipo={tipo}
            nota={{
                id: nota.id,
                titulo: nota.titulo,
                conteudo: nota.conteudo,
                data: nota.data,
            }}
            onVoltar={() => router.push("/anotacoes")}
            onSalvo={(id) => router.push(`/anotacoes?salva=${encodeURIComponent(id)}`)}
        />
    );
}
