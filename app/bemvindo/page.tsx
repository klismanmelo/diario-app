// app/bemvindo/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import Welcome from "../components/welcome";
import { obterResumo } from "@/app/actions/listEntry";

async function WelcomeComDados() {
    await connection(); // adia para o momento da requisição
    const { stats, lastNote } = await obterResumo();
    return <Welcome stats={stats} lastNote={lastNote} />;
}

export default function HomePage() {
    return (
        <Suspense fallback={null}>
            <WelcomeComDados />
        </Suspense>
    );
}