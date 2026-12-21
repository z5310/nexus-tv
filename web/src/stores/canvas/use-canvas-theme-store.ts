import { create } from "zustand";
import type { ThemeName } from "@/stores/use-theme-store";
import { useLayoutEffect } from "react";

type CanvasThemeStore = { theme: ThemeName; active: boolean; setTheme: (theme: ThemeName) => void };

/** 全站与画布统一使用暗黑主题。 */
export const useCanvasThemeStore = create<CanvasThemeStore>()((set) => ({
    theme: "dark",
    active: false,
    setTheme: () => set({ theme: "dark" }),
}));

export function useCanvasThemeScope() {
    useLayoutEffect(() => {
        useCanvasThemeStore.setState({ active: true });
        return () => { useCanvasThemeStore.setState({ active: false }); };
    }, []);
}

export function useActiveTheme(): ThemeName {
    return "dark";
}
