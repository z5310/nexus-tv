import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

type FrostedPopoverProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    content: ReactNode;
    children: ReactNode;
    placement?: "bottom" | "bottomLeft" | "bottomRight" | "top";
    offset?: number;
    className?: string;
    contentClassName?: string;
    style?: CSSProperties;
};

const FROSTED_SURFACE_STYLE: CSSProperties = {
    background: "linear-gradient(180deg, rgba(12, 22, 36, 0.86) 0%, rgba(8, 15, 26, 0.82) 100%)",
    border: "1px solid rgba(148, 197, 255, 0.16)",
    borderRadius: 18,
    backdropFilter: "blur(22px) saturate(135%)",
    WebkitBackdropFilter: "blur(22px) saturate(135%)",
    boxShadow: "0 24px 64px -20px rgba(2, 6, 14, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
    color: "#eef5ff",
};

/** 深海蓝磨砂玻璃浮层：绕开 AntD Popover 实底容器，与画布助手面板保持一致材质。 */
export function FrostedPopover({
    open,
    onOpenChange,
    content,
    children,
    placement = "bottomLeft",
    offset = 8,
    className,
    contentClassName,
    style,
}: FrostedPopoverProps) {
    const reducedMotion = useReducedMotion();
    const triggerRef = useRef<HTMLSpanElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState<{ top: number; left: number; ready: boolean }>({ top: 0, left: 0, ready: false });

    const updatePosition = useCallback(() => {
        const trigger = triggerRef.current;
        const panel = panelRef.current;
        if (!trigger || !panel) return;
        const rect = trigger.getBoundingClientRect();
        const panelRect = panel.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const pad = 12;

        let left = rect.left;
        if (placement === "bottom" || placement === "top") {
            left = rect.left + rect.width / 2 - panelRect.width / 2;
        } else if (placement === "bottomRight") {
            left = rect.right - panelRect.width;
        }
        left = Math.max(pad, Math.min(vw - panelRect.width - pad, left));

        let top = placement === "top" ? rect.top - panelRect.height - offset : rect.bottom + offset;
        if (placement !== "top" && top + panelRect.height > vh - pad && rect.top - panelRect.height - offset >= pad) {
            top = rect.top - panelRect.height - offset;
        }
        top = Math.max(pad, Math.min(vh - panelRect.height - pad, top));

        setPos({ top, left, ready: true });
    }, [offset, placement]);

    useLayoutEffect(() => {
        if (!open) {
            setPos((prev) => (prev.ready ? { ...prev, ready: false } : prev));
            return;
        }
        updatePosition();
        const raf = window.requestAnimationFrame(updatePosition);
        window.addEventListener("resize", updatePosition);
        window.addEventListener("scroll", updatePosition, true);
        return () => {
            window.cancelAnimationFrame(raf);
            window.removeEventListener("resize", updatePosition);
            window.removeEventListener("scroll", updatePosition, true);
        };
    }, [open, updatePosition]);

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node | null;
            if (!target) return;
            if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
            onOpenChange(false);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onOpenChange(false);
        };
        document.addEventListener("pointerdown", onPointerDown, true);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown, true);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open, onOpenChange]);

    return (
        <>
            <span
                ref={triggerRef}
                className="inline-flex"
                onClick={() => onOpenChange(!open)}
            >
                {children}
            </span>
            {typeof document !== "undefined"
                ? createPortal(
                      <AnimatePresence>
                          {open ? (
                              <motion.div
                                  ref={panelRef}
                                  initial={reducedMotion ? false : { opacity: 0, y: 6, scale: 0.97 }}
                                  animate={{ opacity: pos.ready ? 1 : 0, y: 0, scale: 1 }}
                                  exit={reducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.97 }}
                                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                  className={className}
                                  style={{
                                      position: "fixed",
                                      top: pos.top,
                                      left: pos.left,
                                      zIndex: 1080,
                                      maxWidth: "calc(100vw - 24px)",
                                      maxHeight: "calc(100vh - 24px)",
                                      overflow: "hidden",
                                      ...FROSTED_SURFACE_STYLE,
                                      ...style,
                                  }}
                              >
                                  <div className={contentClassName}>{content}</div>
                              </motion.div>
                          ) : null}
                      </AnimatePresence>,
                      document.body,
                  )
                : null}
        </>
    );
}
