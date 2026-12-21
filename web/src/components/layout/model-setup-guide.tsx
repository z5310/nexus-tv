import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, X, Plug } from "lucide-react";
import { useState } from "react";

import { aceternityMotion } from "@/lib/aceternity-motion";
import { navigateToSettings } from "@/lib/settings-navigation";
import { useConfigStore } from "@/stores/use-config-store";
import { useUserStore } from "@/stores/use-user-store";

export function ModelSetupGuide({ hidden = false }: { hidden?: boolean }) {
    const reducedMotion = useReducedMotion();
    const [dismissed, setDismissed] = useState(false);
    const registrationGuide = typeof window !== "undefined" && window.sessionStorage.getItem("yingce:model-setup-guide") === "1";
    const hydrated = useUserStore((state) => state.hydrated);
    const user = useUserStore((state) => state.user);
    const models = useConfigStore((state) => state.config.models);
    if (hidden || dismissed || !hydrated || !user || user.role === "admin" || (!registrationGuide && models.length > 0)) return null;

    const close = () => {
        window.sessionStorage.removeItem("yingce:model-setup-guide");
        setDismissed(true);
    };

    const openModels = () => {
        close();
        navigateToSettings({ section: "models" });
    };

    return (
        <motion.aside initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: aceternityMotion.duration.panel, ease: aceternityMotion.easing.enter }} className="fixed bottom-4 right-4 z-[var(--z-toast)] inline-flex items-center gap-2 overflow-hidden rounded-full border border-sky-300/20 bg-[#0d1726]/82 py-1.5 pl-2.5 pr-1.5 text-xs text-slate-100 shadow-[0_12px_32px_rgba(2,6,14,0.45)] backdrop-blur-xl">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-300"><Plug className="size-3.5" /></span>
            <button type="button" className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-slate-100/90 transition hover:text-white" onClick={openModels}>
                <span>先选择创作模型</span>
                <ArrowRight className="size-3 opacity-70" />
            </button>
            <button type="button" className="grid size-6 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-slate-100" onClick={close} aria-label="关闭模型配置引导"><X className="size-3" /></button>
        </motion.aside>
    );
}
