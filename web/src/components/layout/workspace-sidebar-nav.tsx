import { Popover } from "antd";
import { CircleUserRound, Image as ImageIcon, Infinity as InfinityIcon, Video } from "lucide-react";
import { LayoutGroup, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { Link, useLocation, useSearchParams } from "react-router";

import { BrandLogoFrame } from "@/components/brand/brand-logo";
import { UserAvatar } from "@/components/layout/user-avatar";
import { navigationTools, type NavigationToolSlug } from "@/constant/navigation-tools";
import { useWorkspaceLogout } from "@/hooks/use-workspace-logout";
import { aceternityMotion } from "@/lib/aceternity-motion";
import { cn } from "@/lib/utils";
import { preloadWorkspaceRoute } from "@/lib/workspace-route-modules";
import { useUserStore, type FeatureAvailability } from "@/stores/use-user-store";
import { useAppearanceStore } from "@/stores/use-appearance-store";
import { WorkspaceAccountCard } from "./workspace-account-card";
import { WorkspaceSidebarStorageMeter } from "./workspace-sidebar-storage-meter";

export type WorkspaceNavItem = {
    id: string;
    title: string;
    icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
    to?: string;
    shortcut?: string;
    badge?: string | number;
    action?: "search" | "logout";
    children?: WorkspaceNavItem[];
};

type WorkspaceNavGroup = {
    heading?: string;
    items: WorkspaceNavItem[];
};

function toolItem(slug: NavigationToolSlug, to: string): WorkspaceNavItem {
    const tool = navigationTools.find((item) => item.slug === slug);
    return { id: slug, title: tool?.label ?? slug, icon: tool?.icon, to };
}

function buildNav(features: FeatureAvailability): { groups: WorkspaceNavGroup[]; footer: WorkspaceNavItem[] } {
    const groups: WorkspaceNavGroup[] = [
        {
            items: [
                { ...toolItem("create", "/"), id: "home", title: "创作" },
                ...(features.shortDramaEnabled ? [{ ...toolItem("projects", "/projects"), title: "短剧制作" }] : []),
                { ...toolItem("canvas", "/canvas"), title: "自由画布" },
            ],
        },
        {
            heading: "资源与工具",
            items: [
                ...(features.imageWorkbenchEnabled ? [{ id: "toolbox-image", title: "图片生成", icon: ImageIcon, to: "/toolbox/image" }] : []),
                ...(features.videoWorkbenchEnabled ? [{ id: "toolbox-video", title: "视频生成", icon: Video, to: "/toolbox/video" }] : []),
                { ...toolItem("skills", "/skills"), title: "技能" },
                ...(features.pluginCenterEnabled ? [{ ...toolItem("plugins", "/plugins"), title: "插件" }] : []),
            ],
        },
        {
            heading: "资产与历史",
            items: [
                { ...toolItem("assets", "/assets"), title: "资产" },
                ...(features.taskCenterEnabled ? [{ id: "tasks", title: "创作历史", icon: ImageIcon, to: "/tasks" }] : []),
            ],
        },
    ];

    // 管理、设置和退出登录不再占据参考站式侧栏底部，而是通过用户卡片菜单进入。
    // 路由和写操作仍保留，避免把用户端导航变成无法访问的装饰。
    return { groups, footer: [] };
}

function WorkspaceSidebarProfile({ user }: { user: NonNullable<ReturnType<typeof useUserStore.getState>["user"]> | null }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const profileName = user?.displayName || user?.username || "未登录";

    if (!user) {
        return (
            <Link to="/login" className="app-workspace-sidebar-profile is-collapsed" aria-label="登录" title="登录">
                <span className="app-workspace-sidebar-profile-avatar">
                    <CircleUserRound aria-hidden />
                </span>
            </Link>
        );
    }

    const content = <WorkspaceAccountCard onNavigate={() => setMenuOpen(false)} />;

    return (
        <div className="app-workspace-sidebar-account is-collapsed">
            <WorkspaceSidebarStorageMeter collapsed />
            <div className="app-workspace-sidebar-profile-row is-collapsed">
                <Popover open={menuOpen} onOpenChange={setMenuOpen} trigger="click" placement="rightBottom" arrow={false} rootClassName="workspace-account-popover" content={content}>
                    <button type="button" className="app-workspace-sidebar-profile is-collapsed" aria-label="打开账户菜单" title={profileName}>
                        <UserAvatar user={user} className="app-workspace-sidebar-profile-avatar" />
                    </button>
                </Popover>
            </div>
        </div>
    );
}

function WorkspaceSwitcher({ onNavigate }: { onNavigate: () => void }) {
    const appearance = useAppearanceStore((state) => state.appearance);

    return (
        <div className="app-workspace-sidebar-brand-row relative shrink-0 flex items-center justify-center">
            <Link to="/" onClick={onNavigate} className="app-workspace-sidebar-brand-button group" aria-label={`${appearance.brandName}首页`} title={appearance.brandName}>
                <BrandLogoFrame
                    className="app-workspace-brand-mark grid size-11 shrink-0 place-items-center overflow-hidden rounded-full"
                    logoClassName="size-11 rounded-full object-cover"
                    alt=""
                    fallback={<InfinityIcon className="size-4" strokeWidth={2.2} />}
                />
            </Link>
        </div>
    );
}

function DockNavItem({
    item,
    activeId,
    mouseY,
    onSelect,
    onOpenSearch,
    onLogout,
}: {
    item: WorkspaceNavItem;
    activeId: string;
    mouseY: MotionValue<number>;
    onSelect: (id: string) => void;
    onOpenSearch: () => void;
    onLogout: () => void;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const isActive = activeId === item.id || (item.id === "settings" && activeId.startsWith("settings:"));
    const reducedMotion = useReducedMotion();
    const Icon = item.icon;

    // 参考 React Bits Dock：根据鼠标纵坐标距离做平滑图标缩放。
    const distance = useTransform(mouseY, (val) => {
        const bounds = ref.current?.getBoundingClientRect();
        if (!bounds || !Number.isFinite(val)) return 999;
        return val - bounds.top - bounds.height / 2;
    });
    const iconScaleRaw = useTransform(distance, [-110, 0, 110], [1, 1.24, 1]);
    const iconScale = useSpring(iconScaleRaw, { mass: 0.12, stiffness: 260, damping: 18 });

    const handleClick = () => {
        if (item.action === "search") {
            onOpenSearch();
            return;
        }
        if (item.action === "logout") {
            onLogout();
            return;
        }
        onSelect(item.id);
    };

    const rowClassName = cn(
        "app-workspace-nav-link is-collapsed workspace-dock-item group relative isolate flex w-full flex-col items-center justify-center gap-0.5 rounded-xl select-none",
        isActive ? "is-active font-medium" : "text-foreground/62 hover:text-foreground",
    );
    const activePill = isActive ? <motion.span layoutId="workspace-nav-active-pill" className="app-workspace-nav-active-pill" aria-hidden transition={reducedMotion ? { duration: 0 } : aceternityMotion.spring.dock} /> : null;
    const inner = (
        <>
            {activePill}
            <span className="app-workspace-nav-main relative z-10 flex w-full items-center justify-center">
                {Icon ? (
                    <motion.span
                        className="app-workspace-nav-icon grid place-items-center"
                        style={reducedMotion ? undefined : { scale: iconScale }}
                        aria-hidden
                    >
                        <Icon className="size-[19px] shrink-0" strokeWidth={1.85} />
                    </motion.span>
                ) : (
                    <span className="size-1.5 shrink-0 rounded-full bg-current opacity-40" aria-hidden />
                )}
            </span>
            <span className="workspace-dock-tooltip" aria-hidden="true">
                {item.title}
            </span>
        </>
    );

    const linkTo = item.to;

    return (
        <div ref={ref} className="workspace-dock-slot flex w-full items-center justify-center">
            {linkTo ? (
                <Link
                    to={linkTo}
                    className={rowClassName}
                    data-nav-id={item.id}
                    aria-label={item.title}
                    onClick={handleClick}
                    onFocus={() => preloadWorkspaceRoute(linkTo)}
                    onPointerDown={() => preloadWorkspaceRoute(linkTo)}
                    onPointerEnter={() => preloadWorkspaceRoute(linkTo)}
                >
                    {inner}
                </Link>
            ) : (
                <button
                    type="button"
                    className={rowClassName}
                    data-nav-id={item.id}
                    aria-label={item.title}
                    onClick={handleClick}
                >
                    {inner}
                </button>
            )}
        </div>
    );
}

// 菜单项 id 与实际路由不一定同名：/toolbox/image 和 /toolbox/video 共用 toolbox 前缀，
// 只取首段会让两者都匹配不到任何菜单项，侧栏因此没有高亮。
export function workspaceNavActiveId(pathname: string, section?: string | null) {
    const segments = pathname.split("/").filter(Boolean);
    if (segments[0] === "toolbox" && segments[1]) return `toolbox-${segments[1]}`;
    const slug = segments[0] || "home";
    if (slug === "create") return "home";
    return slug === "settings" && section ? `settings:${section}` : slug;
}

export function WorkspaceSidebarNav({ onNavigate, onOpenSearch }: { collapsed?: boolean; onNavigate: () => void; onOpenSearch: () => void; onExpand?: () => void; onCollapse?: () => void }) {
    const { pathname } = useLocation();
    const [searchParams] = useSearchParams();
    const features = useUserStore((state) => state.features);
    const user = useUserStore((state) => state.user);
    const { handleLogout } = useWorkspaceLogout();
    const { groups } = useMemo(() => buildNav(features), [features]);
    const activeId = workspaceNavActiveId(pathname, searchParams.get("section"));
    const mouseY = useMotionValue(Infinity);

    return (
        <div className="app-workspace-sidebar-nav is-collapsed workspace-dock-shell flex h-full shrink-0 flex-col items-center">
            <div className="workspace-dock-rail flex h-full w-full flex-col items-center">
                <WorkspaceSwitcher onNavigate={onNavigate} />

                <LayoutGroup id="workspace-sidebar-nav">
                    <nav
                        aria-label="主导航"
                        onMouseMove={(event) => mouseY.set(event.clientY)}
                        onMouseLeave={() => mouseY.set(Infinity)}
                        className="app-workspace-sidebar-scroll-area workspace-dock-scroll flex min-h-0 w-full flex-1 flex-col items-center overflow-y-auto"
                    >
                        {groups.map((group, groupIndex) => (
                            <div key={groupIndex} className="app-workspace-nav-group workspace-dock-group flex w-full shrink-0 flex-col items-center" data-nav-group-heading={group.heading || ""}>
                                {groupIndex > 0 ? <span className="workspace-dock-divider" aria-hidden /> : null}
                                {group.items.map((item) => (
                                    <DockNavItem
                                        key={item.id}
                                        item={item}
                                        activeId={activeId}
                                        mouseY={mouseY}
                                        onSelect={onNavigate}
                                        onOpenSearch={onOpenSearch}
                                        onLogout={() => void handleLogout()}
                                    />
                                ))}
                            </div>
                        ))}
                    </nav>
                </LayoutGroup>

                <div className="app-workspace-sidebar-footer workspace-dock-footer shrink-0">
                    <WorkspaceSidebarProfile user={user} />
                </div>
            </div>
        </div>
    );
}
