import type { Metadata } from "next";
import FormAuth from "../components/auth/form-auth";

export const metadata: Metadata = { title: "Entrar · Marginália" };

export default function EntrarPage() {
    return <FormAuth modo="entrar" />;
}
