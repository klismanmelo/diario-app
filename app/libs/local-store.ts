"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Pequeno "store" em cima do localStorage, lido com useSyncExternalStore.
 * No servidor (e na hidratação) o valor é sempre o `fallback`, então não há
 * erro de hidratação e não é preciso setState dentro de useEffect.
 */

const EVENTO = "marginalia:storage";

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(EVENTO, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(EVENTO, callback);
    };
}

export function lerStorage(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null; // storage indisponível (modo privado, bloqueado etc.)
    }
}

export function gravarStorage(key: string, value: string | null) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
    } catch {
        /* storage indisponível */
    }
    window.dispatchEvent(new Event(EVENTO));
}

/** Lê e grava uma chave do localStorage, re-renderizando quando ela muda. */
export function useLocalStorage(key: string, fallback = "") {
    const value = useSyncExternalStore(
        subscribe,
        () => lerStorage(key) ?? fallback,
        () => fallback,
    );
    const setValue = useCallback(
        (next: string | null) => gravarStorage(key, next),
        [key],
    );
    return [value, setValue] as const;
}

/** Deriva um valor (string/number/boolean) do localStorage. */
export function useStorageSnapshot<T extends string | number | boolean>(
    getSnapshot: () => T,
    serverValue: T,
) {
    return useSyncExternalStore(subscribe, getSnapshot, () => serverValue);
}

const nadaParaAssinar = () => () => {};

/** Valor que só existe no navegador (data/hora local), sem setState em efeito. */
export function useClientValue<T extends string | number | boolean>(
    getValue: () => T,
    serverValue: T,
) {
    return useSyncExternalStore(nadaParaAssinar, getValue, () => serverValue);
}
