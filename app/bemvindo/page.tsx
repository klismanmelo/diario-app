// app/bemvindo/page.tsx
import { Suspense } from "react";
import Welcome from "../components/welcome";
import { obterResumo } from "@/app/actions/listEntry";

async function WelcomeComDados() {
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