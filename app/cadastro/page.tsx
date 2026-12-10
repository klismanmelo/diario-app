import type { Metadata } from "next";
import FormAuth from "../components/auth/form-auth";

export const metadata: Metadata = { title: "Criar conta · Marginália" };

export default function CadastroPage() {
    return <FormAuth modo="cadastro" />;
}
