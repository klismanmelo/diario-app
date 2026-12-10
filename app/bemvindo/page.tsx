// app/bemvindo/page.tsx
import { Suspense } from "react";
import { exigirUsuario } from "@/app/libs/sessao";
import Welcome from "../components/welcome";
import { obterResumo } from "@/app/services/anotacoes";

async function WelcomeComDados() {
    const usuario = await exigirUsuario(); // sessão: só na hora da requisição
    const { stats, lastNote } = await obterResumo(usuario.id);
    return <Welcome stats={stats} lastNote={lastNote} nomeConta={usuario.nome} />;
}

export default function HomePage() {
    return (
        <Suspense fallback={null}>
            <WelcomeComDados />
        </Suspense>
    );
}