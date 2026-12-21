import { memo, useEffect, useRef } from "react";

import { Particles } from "@/components/ui/particles";
import { cn } from "@/lib/utils";

type ShootingStar = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    length: number;
    life: number;
    maxLife: number;
    width: number;
};

export type StarfieldBackgroundProps = {
    /** fixed 用于全屏背景，contained 用于局部容器背景。 */
    variant?: "fixed" | "contained";
    /** 是否启用偶发流星划过。 */
    shootingStars?: boolean;
    /** 粒子星空数量，透传给 React Bits Particles。 */
    maxStars?: number;
    className?: string;
};

const STAR_COLORS = ["#f8fafc", "#bae6fd", "#7dd3fc", "#e0f2fe", "#fef3c7"];

/**
 * 深空星空与偶发流星背景组件：
 * - 底层采用 React Bits WebGL2 Particles（3D 纵深视差 + 自然错峰闪烁）；
 * - 上层叠加轻量 Canvas 偶发流星（后台标签页暂停 rAF，遵循 prefers-reduced-motion）。
 */
export const StarfieldBackground = memo(function StarfieldBackground({
    variant = "contained",
    shootingStars = true,
    maxStars = 320,
    className,
}: StarfieldBackgroundProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!shootingStars) return undefined;
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const ctx = canvas.getContext("2d", { alpha: true });
        if (!ctx) return undefined;

        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        let reducedMotion = media.matches;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let meteors: ShootingStar[] = [];
        let rafId = 0;
        let lastTime = 0;
        let nextMeteorAt = performance.now() + 2800 + Math.random() * 4200;

        const spawnMeteor = () => {
            if (meteors.length >= 2 || width < 320 || height < 240) return;
            const startX = width * (0.2 + Math.random() * 0.68);
            const startY = height * (Math.random() * 0.36);
            const angle = (22 + Math.random() * 14) * (Math.PI / 180);
            const speed = 420 + Math.random() * 240;
            meteors.push({
                x: startX,
                y: startY,
                vx: -Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                length: 95 + Math.random() * 85,
                life: 0,
                maxLife: 0.75 + Math.random() * 0.5,
                width: 1.05 + Math.random() * 0.7,
            });
        };

        const drawFrame = (time: number, dt: number) => {
            ctx.clearRect(0, 0, width, height);
            if (reducedMotion) return;

            if (time >= nextMeteorAt) {
                spawnMeteor();
                nextMeteorAt = time + 5000 + Math.random() * 6800;
            }

            for (let i = meteors.length - 1; i >= 0; i -= 1) {
                const meteor = meteors[i];
                meteor.life += dt;
                meteor.x += meteor.vx * dt;
                meteor.y += meteor.vy * dt;

                const progress = meteor.life / meteor.maxLife;
                if (progress >= 1 || meteor.x < -meteor.length || meteor.y > height + meteor.length) {
                    meteors.splice(i, 1);
                    continue;
                }

                const fade = Math.sin(progress * Math.PI);
                const speed = Math.hypot(meteor.vx, meteor.vy);
                const tailX = meteor.x - (meteor.vx / speed) * meteor.length;
                const tailY = meteor.y - (meteor.vy / speed) * meteor.length;

                const gradient = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
                gradient.addColorStop(0, `rgba(224, 247, 255, ${(0.88 * fade).toFixed(3)})`);
                gradient.addColorStop(0.28, `rgba(125, 211, 252, ${(0.44 * fade).toFixed(3)})`);
                gradient.addColorStop(1, "rgba(125, 211, 252, 0)");

                ctx.strokeStyle = gradient;
                ctx.lineWidth = meteor.width;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(meteor.x, meteor.y);
                ctx.lineTo(tailX, tailY);
                ctx.stroke();

                ctx.fillStyle = `rgba(240, 252, 255, ${(0.95 * fade).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(meteor.x, meteor.y, meteor.width * 1.12, 0, Math.PI * 2);
                ctx.fill();
            }
        };

        const resize = () => {
            const parent = canvas.parentElement;
            const nextWidth = variant === "fixed" ? window.innerWidth : parent?.clientWidth || window.innerWidth;
            const nextHeight = variant === "fixed" ? window.innerHeight : parent?.clientHeight || window.innerHeight;
            if (!nextWidth || !nextHeight) return;
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            width = nextWidth;
            height = nextHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);
        };

        const stopLoop = () => {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        };

        const loop = (time: number) => {
            if (document.visibilityState === "hidden" || reducedMotion) {
                rafId = 0;
                return;
            }
            const dt = lastTime ? Math.min(0.05, (time - lastTime) * 0.001) : 0.016;
            lastTime = time;
            drawFrame(time, dt);
            rafId = requestAnimationFrame(loop);
        };

        const startLoop = () => {
            if (reducedMotion || document.visibilityState === "hidden" || rafId) return;
            lastTime = 0;
            rafId = requestAnimationFrame(loop);
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden") stopLoop();
            else startLoop();
        };

        const handleMotionChange = (event: MediaQueryListEvent) => {
            reducedMotion = event.matches;
            meteors = [];
            if (reducedMotion) {
                stopLoop();
                ctx.clearRect(0, 0, width, height);
            } else {
                startLoop();
            }
        };

        resize();
        startLoop();

        const observer = variant === "contained" && canvas.parentElement ? new ResizeObserver(resize) : null;
        if (observer && canvas.parentElement) observer.observe(canvas.parentElement);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        media.addEventListener("change", handleMotionChange);

        return () => {
            stopLoop();
            observer?.disconnect();
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            media.removeEventListener("change", handleMotionChange);
        };
    }, [shootingStars, variant]);

    return (
        <div
            className={cn(
                "starfield-background pointer-events-none overflow-hidden select-none",
                variant === "fixed" ? "fixed inset-0 z-0" : "absolute inset-0 z-0",
                className,
            )}
            aria-hidden="true"
        >
            <Particles
                particleCount={maxStars}
                particleSpread={12}
                speed={0.08}
                particleColors={STAR_COLORS}
                moveParticlesOnHover={false}
                particleHoverFactor={0.6}
                hoverEffect="parallax"
                clickBurst={false}
                alphaParticles={false}
                particleBaseSize={72}
                sizeRandomness={1.2}
                cameraDistance={20}
                shape="circle"
                glow={0.55}
                twinkle={0.85}
                pixelRatio={1.5}
                intro
                opacity={0.92}
                className="absolute inset-0"
            />
            {shootingStars ? <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 block size-full" /> : null}
        </div>
    );
});
