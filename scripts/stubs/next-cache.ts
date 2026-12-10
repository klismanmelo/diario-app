// Stub de next/cache para rodar server actions fora do Next (só nos testes).
export function revalidatePath(path: string, type?: "layout" | "page"): void {
    void path;
    void type;
}
export function revalidateTag(tag: string): void {
    void tag;
}
