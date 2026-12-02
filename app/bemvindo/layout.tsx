import AppShell from "../components/app-shell";

export default function BemvindoLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return <AppShell>{children}</AppShell>;
}