import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Tabs } from "antd";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";

import { BrandLogo } from "@/components/brand/brand-logo";
import { SiteComplianceFooter } from "@/components/layout/site-compliance-footer";
import { StarfieldBackground } from "@/components/ui/starfield-background";
import { useAppearanceStore } from "@/stores/use-appearance-store";
import { useThemeStore } from "@/stores/use-theme-store";

const AUTH_TABS = [
    { key: "login", label: "登录" },
    { key: "register", label: "注册" },
];

const authCopy = {
    login: {
        eyebrow: "WELCOME BACK",
        title: "进入创作现场",
        description: "继续编辑你的画布、素材与生成任务。",
    },
    register: {
        eyebrow: "CREATE ACCOUNT",
        title: "建立你的创作空间",
        description: "一个账号管理画布、素材、技能和模型偏好。",
    },
    recovery: {
        eyebrow: "ACCOUNT RECOVERY",
        title: "重新设置密码",
        description: "验证账号邮箱后，设置一个新的登录密码。",
    },
} as const;

export function LinuxDOIcon() {
    return (
        <span
            aria-hidden
            className="size-5 shrink-0 rounded-full"
            style={{
                background: "linear-gradient(to bottom, #1d1d1f 0 33.333%, #efefef 33.333% 66.666%, #feb005 66.666% 100%)",
                boxShadow: "0 0 0 1px rgba(255,255,255,.14)",
            }}
        />
    );
}

export function AuthScene() {
    const appearance = useAppearanceStore((state) => state.appearance);
    const theme = useThemeStore((state) => state.theme);
    const location = useLocation();
    const navigate = useNavigate();
    const reducedMotion = useReducedMotion();
    const videoRef = useRef<HTMLVideoElement>(null);
    const [failedPosterURL, setFailedPosterURL] = useState("");
    const [failedVideoURL, setFailedVideoURL] = useState("");
    const recovery = location.pathname === "/forgot-password";
    const activeTab = location.pathname === "/register" ? "register" : "login";
    const copy = recovery ? authCopy.recovery : activeTab === "register" ? authCopy.register : authCopy.login;
    const resolvedVideoUrl = appearance.authVideoConfigured && appearance.authVideoUrl ? appearance.authVideoUrl : "/auth/login-bg.mp4";
    const resolvedPosterUrl = appearance.authVideoPosterConfigured ? appearance.authVideoPosterUrl : "";
    const hasVideo = Boolean(resolvedVideoUrl && failedVideoURL !== resolvedVideoUrl);

    useEffect(() => {
        if (!hasVideo) return;
        const el = videoRef.current;
        if (!el) return;
        el.muted = true;
        void el.play().catch(() => {});
    }, [resolvedVideoUrl, hasVideo]);

    return (
        <main className="auth-scene relative h-dvh min-h-0 overflow-y-auto lg:overflow-hidden">
            <StarfieldBackground />
            <div className="relative z-10 grid min-h-full lg:h-full lg:grid-cols-[minmax(0,1.28fr)_minmax(480px,1fr)]">
                <section className="auth-scene-hero relative min-h-[240px] overflow-hidden sm:min-h-[300px] lg:min-h-0" aria-label={`${appearance.brandName}品牌影片`}>
                    {hasVideo ? (
                        <video
                            ref={videoRef}
                            className="auth-scene-video absolute inset-0 size-full scale-[1.06] object-cover"
                            src={resolvedVideoUrl}
                            poster={resolvedPosterUrl || undefined}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="auto"
                            onError={() => setFailedVideoURL(resolvedVideoUrl)}
                        />
                    ) : resolvedPosterUrl && failedPosterURL !== resolvedPosterUrl ? (
                        <img
                            className="absolute inset-0 size-full object-cover"
                            src={resolvedPosterUrl}
                            alt=""
                            decoding="async"
                            onError={() => setFailedPosterURL(resolvedPosterUrl)}
                        />
                    ) : null}
                    <div aria-hidden className="auth-scene-hero-overlay absolute inset-0" />
                    <div aria-hidden className="auth-scene-video-blend absolute inset-y-0 right-0 hidden w-[clamp(140px,16vw,260px)] lg:block" />
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-5 sm:p-7 lg:p-9">
                        <Link to="/" className="auth-scene-brand inline-flex items-center gap-2.5 text-sm font-semibold drop-shadow-sm transition-opacity hover:opacity-80">
                            <BrandLogo theme={theme} className="size-7" alt="" fallback={<span className="size-7 bg-current" style={{ mask: "url(/logo.svg) center / contain no-repeat", WebkitMask: "url(/logo.svg) center / contain no-repeat" }} />} />
                            {appearance.brandName}
                        </Link>
                    </div>
                </section>

                <section className="auth-scene-form-pane relative flex min-h-[620px] flex-col items-center overflow-y-auto px-4 pt-20 sm:px-8 lg:min-h-0 lg:px-10 lg:pt-16">
                    <Link to="/" className="auth-scene-return absolute right-5 top-5 z-20 inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs backdrop-blur-xl transition lg:right-8 lg:top-8">
                        <ArrowLeft className="size-3.5" />
                        返回首页
                    </Link>

                    <div className="flex w-full flex-1 items-center justify-center" style={{ perspective: "1400px" }}>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={recovery ? "recovery" : activeTab}
                                initial={reducedMotion ? false : { rotateY: activeTab === "register" ? 90 : -90, scale: 0.95 }}
                                animate={{
                                    rotateY: 0,
                                    scale: 1,
                                    transition: { duration: 0.24, ease: [0.0, 0.0, 0.2, 1] },
                                }}
                                exit={
                                    reducedMotion
                                        ? undefined
                                        : {
                                              rotateY: activeTab === "register" ? -90 : 90,
                                              scale: 0.95,
                                              transition: { duration: 0.18, ease: [0.4, 0.0, 1, 1] },
                                          }
                                }
                                className="my-auto w-full max-w-[440px]"
                                style={{ transformStyle: "preserve-3d", backfaceVisibility: "hidden", willChange: "transform" }}
                            >
                                <div className="auth-scene-card h-auto overflow-hidden rounded-2xl backdrop-blur-2xl">
                                    <section aria-label={copy.title} className={`flex flex-col ${recovery ? "min-h-[520px]" : "min-h-[420px]"}`}>
                                        {recovery ? (
                                            <header className="px-7 pb-5 pt-7 sm:px-8 sm:pt-8">
                                                <p className="auth-scene-eyebrow text-[11px] font-semibold tracking-[0.18em]">{copy.eyebrow}</p>
                                                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-50">{copy.title}</h2>
                                                <p className="auth-scene-muted mt-1.5 text-sm leading-6">{copy.description}</p>
                                            </header>
                                        ) : (
                                            <div className="px-7 pt-7 sm:px-8 sm:pt-8">
                                                <Tabs className="auth-card-tabs" activeKey={activeTab} items={AUTH_TABS} onChange={(key) => navigate({ pathname: key === "register" ? "/register" : "/login", search: location.search })} />
                                            </div>
                                        )}
                                        <div className="flex-1 px-7 py-6 sm:px-8 sm:py-7">
                                            <Outlet />
                                        </div>
                                    </section>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                    <SiteComplianceFooter variant="auth" className="relative inset-auto w-full shrink-0" />
                </section>
            </div>
        </main>
    );
}
