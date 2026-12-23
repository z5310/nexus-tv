import { memo, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AudioLines, ChevronDown, ChevronRight, Clock3, Copy, Crosshair, FileText, Folder, FolderMinus, Image, Layers, Lock, PanelTop, Pencil, Pipette, Search, Shuffle, Trash2, Ungroup, Unlock, X } from "lucide-react";

const GROUP_COLOR_SWATCHES = ["#f43f5e", "#22c55e", "#38bdf8", "#8b5cf6", "#f59e0b", "#06b6d4", "#6366f1", "#f97316"];

import { CanvasVideoPreviewImage } from "@/components/canvas/canvas-video-preview-image";
import { WorkspaceState } from "@/components/layout/workspace-state";
import { canvasNodeMaterialSummary, canvasNodeSearchTimes } from "@/lib/canvas/canvas-node-search";
import type { AiConfig } from "@/stores/use-config-store";
import { getNodeListLabel } from "@/lib/canvas/node-registry";
import { CanvasNodeType, type CanvasNodeData } from "@/types/canvas";
import { Video as CanvasVideoIcon } from "lucide-react";

export function CanvasWorkspaceNodeListPanel({
    nodes,
    config,
    results,
    query,
    deferredQuery,
    selectedNodeIds,
    onQueryChange,
    onFocus,
    onRenameNode,
    onToggleLock,
    onToggleFrame,
    onSetGroupColor,
    onUngroup,
    onRemoveFromGroup,
    onCopyNode,
    onDeleteNode,
}: {
    nodes: CanvasNodeData[];
    config: AiConfig;
    results: CanvasNodeData[];
    query: string;
    deferredQuery: string;
    selectedNodeIds: Set<string>;
    onQueryChange: (value: string) => void;
    onFocus: (nodeId: string) => void;
    onRenameNode?: (nodeId: string, title: string) => void;
    onToggleLock?: (nodeId: string) => void;
    onToggleFrame?: (nodeId: string) => void;
    onSetGroupColor?: (nodeId: string, color: string) => void;
    onUngroup?: (nodeId: string) => void;
    onRemoveFromGroup?: (nodeId: string) => void;
    onCopyNode?: (nodeId: string) => void;
    onDeleteNode?: (nodeId: string) => void;
}) {
    const [collapsedGroupIds, setCollapsedGroupIds] = useState<Set<string>>(() => new Set());
    const [contextMenu, setContextMenu] = useState<{ nodeId: string; x: number; y: number } | null>(null);
    const [renamingNodeId, setRenamingNodeId] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!contextMenu) return;
        const close = (event: MouseEvent) => {
            if (menuRef.current?.contains(event.target as Node)) return;
            setContextMenu(null);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setContextMenu(null);
        };
        window.addEventListener("pointerdown", close);
        window.addEventListener("keydown", onKeyDown);
        return () => {
            window.removeEventListener("pointerdown", close);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [contextMenu]);

    const menuNode = contextMenu ? nodes.find((node) => node.id === contextMenu.nodeId) || null : null;
    const toggleGroup = (groupId: string) => {
        setCollapsedGroupIds((current) => {
            const next = new Set(current);
            if (next.has(groupId)) next.delete(groupId);
            else next.add(groupId);
            return next;
        });
    };
    const { rootNodes, childrenByParentId } = useMemo(() => {
        if (deferredQuery) return { rootNodes: results, childrenByParentId: new Map<string, CanvasNodeData[]>() };
        const resultIdSet = new Set(results.map((node) => node.id));
        const byParent = new Map<string, CanvasNodeData[]>();
        const roots: CanvasNodeData[] = [];
        for (const node of results) {
            if (node.parentId && resultIdSet.has(node.parentId)) {
                const list = byParent.get(node.parentId);
                if (list) list.push(node);
                else byParent.set(node.parentId, [node]);
            } else {
                roots.push(node);
            }
        }
        return { rootNodes: roots, childrenByParentId: byParent };
    }, [deferredQuery, results]);

    const renderTreeNode = (node: CanvasNodeData, depth: number) => {
        const children = childrenByParentId.get(node.id) || [];
        const hasChildren = children.length > 0;
        const collapsed = collapsedGroupIds.has(node.id);
        return (
            <div key={node.id}>
                <CanvasNodeListItem
                    node={node}
                    config={config}
                    active={selectedNodeIds.has(node.id)}
                    depth={depth}
                    hasChildren={hasChildren}
                    childCount={children.length}
                    collapsed={collapsed}
                    editing={renamingNodeId === node.id}
                    onCommitRename={(title) => {
                        setRenamingNodeId(null);
                        if (title.trim() && onRenameNode) onRenameNode(node.id, title.trim());
                    }}
                    onCancelRename={() => setRenamingNodeId(null)}
                    onContextMenu={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setContextMenu({ nodeId: node.id, x: Math.min(event.clientX, window.innerWidth - 228), y: Math.min(event.clientY, window.innerHeight - 340) });
                    }}
                    onToggleCollapse={hasChildren ? () => toggleGroup(node.id) : undefined}
                    onSelect={() => onFocus(node.id)}
                />
                {hasChildren && !collapsed ? (
                    <div className="ml-4 border-l border-foreground/10 pl-1">
                        {children.map((child) => renderTreeNode(child, depth + 1))}
                    </div>
                ) : null}
            </div>
        );
    };

    return (
        <>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-2">
                <Layers className="size-3.5 shrink-0" />
                <span className="truncate text-xs font-semibold">画布节点</span>
                <span className="tabular-nums text-foreground/32">{nodes.length.toLocaleString("zh-CN")}</span>
            </header>
            <div className="shrink-0 border-b border-border/70 p-2">
                <label className="flex h-8 items-center gap-2 rounded-[var(--r-md)] bg-foreground/[.045] px-2 focus-within:ring-2 focus-within:ring-[var(--workspace-accent-soft)]">
                    <Search className="size-3.5 shrink-0 text-foreground/32" />
                    <input
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-foreground/28"
                        placeholder="搜索节点、章节、镜头、模型或标签…"
                        aria-label="搜索画布节点"
                    />
                    {query ? (
                        <button type="button" onClick={() => onQueryChange("")} className="grid size-5 shrink-0 place-items-center rounded text-foreground/32 hover:bg-surface-hover hover:text-foreground" aria-label="清空搜索">
                            <X className="size-3" />
                        </button>
                    ) : null}
                </label>
                {deferredQuery ? <div className="mt-1 px-0.5 text-[var(--fs-micro)] tabular-nums text-foreground/35">找到 {results.length.toLocaleString("zh-CN")} 个节点</div> : null}
            </div>
            <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain py-1" role="listbox" aria-label="画布节点列表" onScroll={() => setContextMenu(null)}>
                {results.length ? (
                    rootNodes.map((node) => renderTreeNode(node, 0))
                ) : (
                    <WorkspaceState icon="canvas" compact title="没有匹配节点" description="换一个关键词继续搜索。" />
                )}
            </div>
            {contextMenu && menuNode ? createPortal(
                <div
                    ref={menuRef}
                    role="menu"
                    className="fixed z-[9999] w-[216px] rounded-xl border border-white/10 bg-[#17191d]/95 p-1.5 text-xs text-[#e5e7eb] shadow-2xl backdrop-blur-xl"
                    style={{ left: contextMenu.x, top: contextMenu.y }}
                    onContextMenu={(event) => event.preventDefault()}
                    onPointerDown={(event) => event.stopPropagation()}
                >
                    <div className="flex items-center justify-between gap-2 px-2 py-1.5 text-[11px] font-medium text-white/55">
                        <span className="truncate">{menuNode.title || getNodeListLabel(menuNode.type)}</span>
                        {menuNode.metadata?.locked ? <Lock className="size-3 shrink-0" /> : null}
                    </div>
                    <div className="my-1 h-px bg-white/[0.07]" />
                    <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10" onClick={() => { onFocus(menuNode.id); setContextMenu(null); }}>
                        <Crosshair className="size-3.5 text-white/65" />
                        <span>定位到画布</span>
                    </button>
                    {onRenameNode ? (
                        <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10" onClick={() => { setRenamingNodeId(menuNode.id); setContextMenu(null); }}>
                            <Pencil className="size-3.5 text-white/65" />
                            <span>重命名</span>
                        </button>
                    ) : null}
                    {menuNode.type === CanvasNodeType.Frame && onSetGroupColor ? (
                        <div className="my-1 rounded-lg bg-white/[0.04] px-2 py-2">
                            <div className="mb-1.5 flex items-center justify-between text-[11px] text-white/50">
                                <span>分组颜色</span>
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[10px] text-sky-400 transition-colors hover:bg-white/10"
                                    onClick={() => {
                                        const current = menuNode.metadata?.frame?.groupColor;
                                        const pool = GROUP_COLOR_SWATCHES.filter((color) => color !== current);
                                        const next = pool[Math.floor(Math.random() * pool.length)] || GROUP_COLOR_SWATCHES[0]!;
                                        onSetGroupColor(menuNode.id, next);
                                    }}
                                >
                                    <Shuffle className="size-2.5" />
                                    随机
                                </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {GROUP_COLOR_SWATCHES.map((swatch) => {
                                    const activeSwatch = menuNode.metadata?.frame?.groupColor?.toLowerCase() === swatch.toLowerCase();
                                    return (
                                        <button
                                            key={swatch}
                                            type="button"
                                            aria-label={`设为 ${swatch}`}
                                            className="size-4 rounded-full transition-transform hover:scale-110"
                                            style={{
                                                background: swatch,
                                                boxShadow: activeSwatch ? "0 0 0 2px #17191d, 0 0 0 3.5px #ffffff" : undefined,
                                            }}
                                            onClick={() => onSetGroupColor(menuNode.id, swatch)}
                                        />
                                    );
                                })}
                                <label
                                    title="自定义颜色"
                                    className="grid size-4 cursor-pointer place-items-center rounded-full border border-white/25 bg-white/10 text-white/80 transition-colors hover:bg-white/20"
                                >
                                    <Pipette className="size-2.5" />
                                    <input
                                        type="color"
                                        className="sr-only"
                                        value={menuNode.metadata?.frame?.groupColor || "#38bdf8"}
                                        onChange={(event) => onSetGroupColor(menuNode.id, event.target.value)}
                                    />
                                </label>
                            </div>
                        </div>
                    ) : null}
                    {menuNode.type === CanvasNodeType.Frame && onToggleFrame ? (
                        <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10" onClick={() => { onToggleFrame(menuNode.id); setContextMenu(null); }}>
                            <PanelTop className="size-3.5 text-white/65" />
                            <span>{menuNode.metadata?.frame?.collapsed ? "展开分组" : "折叠分组"}</span>
                        </button>
                    ) : null}
                    {menuNode.type === CanvasNodeType.Frame && onUngroup ? (
                        <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10" onClick={() => { onUngroup(menuNode.id); setContextMenu(null); }}>
                            <Ungroup className="size-3.5 text-white/65" />
                            <span>解散分组</span>
                        </button>
                    ) : null}
                    {menuNode.parentId && onRemoveFromGroup ? (
                        <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10" onClick={() => { onRemoveFromGroup(menuNode.id); setContextMenu(null); }}>
                            <FolderMinus className="size-3.5 text-white/65" />
                            <span>移出分组</span>
                        </button>
                    ) : null}
                    <div className="my-1 h-px bg-white/[0.07]" />
                    {onToggleLock ? (
                        <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10" onClick={() => { onToggleLock(menuNode.id); setContextMenu(null); }}>
                            {menuNode.metadata?.locked ? <Unlock className="size-3.5 text-white/65" /> : <Lock className="size-3.5 text-white/65" />}
                            <span>{menuNode.metadata?.locked ? "解锁" : "锁定"}</span>
                        </button>
                    ) : null}
                    {onCopyNode ? (
                        <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/10" onClick={() => { onCopyNode(menuNode.id); setContextMenu(null); }}>
                            <Copy className="size-3.5 text-white/65" />
                            <span>{menuNode.type === CanvasNodeType.Frame ? "复制分组及内容" : "复制"}</span>
                        </button>
                    ) : null}
                    {onDeleteNode ? (
                        <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-rose-400 transition-colors hover:bg-rose-500/15" onClick={() => { onDeleteNode(menuNode.id); setContextMenu(null); }}>
                            <Trash2 className="size-3.5" />
                            <span>{menuNode.type === CanvasNodeType.Frame ? "删除分组" : "删除"}</span>
                        </button>
                    ) : null}
                </div>,
                document.body,
            ) : null}
        </>
    );
}

const CanvasNodeListItem = memo(function CanvasNodeListItem({
    node,
    config,
    active,
    depth = 0,
    hasChildren = false,
    childCount = 0,
    collapsed = false,
    editing = false,
    onCommitRename,
    onCancelRename,
    onContextMenu,
    onToggleCollapse,
    onSelect,
}: {
    node: CanvasNodeData;
    config: AiConfig;
    active: boolean;
    depth?: number;
    hasChildren?: boolean;
    childCount?: number;
    collapsed?: boolean;
    editing?: boolean;
    onCommitRename?: (title: string) => void;
    onCancelRename?: () => void;
    onContextMenu?: (event: React.MouseEvent) => void;
    onToggleCollapse?: () => void;
    onSelect: () => void;
}) {
    const [draftTitle, setDraftTitle] = useState(node.title || "");
    useEffect(() => {
        if (editing) setDraftTitle(node.title || "");
    }, [editing, node.title]);
    const times = canvasNodeSearchTimes(node);
    const materialSummary = canvasNodeMaterialSummary(node, config);
    const groupColor = node.type === CanvasNodeType.Frame ? node.metadata?.frame?.groupColor : undefined;
    return (
        <div
            role="option"
            aria-selected={active}
            className="flex w-full items-center gap-1 rounded-[var(--r-md)] pr-2 transition-[background-color,box-shadow] hover:bg-[var(--surface-hover)]"
            style={{
                paddingLeft: depth > 0 ? 4 : 4,
                background: active ? "var(--surface-active)" : undefined,
                boxShadow: active ? "inset 0 0 0 1px color-mix(in srgb, var(--foreground) 10%, transparent)" : undefined,
                contentVisibility: "auto",
                containIntrinsicSize: "48px",
            }}
            onContextMenu={onContextMenu}
        >
            {hasChildren && onToggleCollapse ? (
                <button
                    type="button"
                    aria-label={collapsed ? `展开${node.title}` : `收起${node.title}`}
                    aria-expanded={!collapsed}
                    className="grid size-5 shrink-0 place-items-center rounded text-foreground/45 transition-colors hover:bg-foreground/10 hover:text-foreground"
                    onClick={(event) => {
                        event.stopPropagation();
                        onToggleCollapse();
                    }}
                >
                    {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                </button>
            ) : (
                <span className="w-2 shrink-0" aria-hidden="true" />
            )}
            <button
                type="button"
                className="grid min-w-0 flex-1 grid-cols-[44px_minmax(0,1fr)] items-center gap-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                onClick={onSelect}
            >
                <CanvasNodeListThumbnail node={node} groupColor={groupColor} />
                <span className="min-w-0 self-center">
                    <span className="flex min-w-0 items-center gap-1.5">
                        {groupColor ? <span className="size-2 shrink-0 rounded-full" style={{ background: groupColor }} aria-hidden="true" /> : null}
                        {editing ? (
                            <input
                                autoFocus
                                value={draftTitle}
                                onChange={(event) => setDraftTitle(event.target.value)}
                                onClick={(event) => event.stopPropagation()}
                                onBlur={() => onCommitRename?.(draftTitle)}
                                onKeyDown={(event) => {
                                    event.stopPropagation();
                                    if (event.key === "Enter") onCommitRename?.(draftTitle);
                                    if (event.key === "Escape") onCancelRename?.();
                                }}
                                className="h-5 min-w-0 flex-1 rounded border border-sky-400/60 bg-black/40 px-1 text-xs font-medium text-foreground outline-none"
                            />
                        ) : (
                            <span className="min-w-0 truncate text-xs font-medium leading-4 text-foreground" title={node.title}>
                                {node.title || getNodeListLabel(node.type)}
                            </span>
                        )}
                        {hasChildren && !editing ? <span className="shrink-0 rounded-full bg-foreground/[0.08] px-1.5 py-0.5 text-[10px] leading-none text-foreground/55 tabular-nums">{childCount}</span> : null}
                        {node.metadata?.locked ? <Lock className="size-2.5 shrink-0 text-foreground/40" /> : null}
                    </span>
                    <span className="mt-0.5 block truncate text-[var(--fs-label)] leading-3 text-foreground/45" title={materialSummary}>
                        {materialSummary}
                    </span>
                    <span className="mt-0.5 flex min-w-0 items-center gap-1 text-[var(--fs-label)] leading-3 text-foreground/40">
                        <Clock3 className="size-2.5 shrink-0" />
                        <span className="mt-0.5 block text-[var(--fs-label)] tabular-nums text-foreground/35" title={fullTime(times.updatedAt)}>
                            {times.updatedLabel}
                        </span>
                    </span>
                </span>
            </button>
        </div>
    );
});

function CanvasNodeListThumbnail({ node, groupColor }: { node: CanvasNodeData; groupColor?: string }) {
    const [failed, setFailed] = useState(false);
    const mediaSource =
        node.metadata?.drawingPreviewUrl ||
        node.metadata?.characterCoverUrl ||
        node.metadata?.folder?.themeCover ||
        (node.type === CanvasNodeType.Image || node.type === CanvasNodeType.Panorama || node.type === CanvasNodeType.ColorGrade ? node.metadata?.content : undefined);
    const commonClass = "h-9 w-11 rounded-[var(--r-sm)] border object-cover";
    const commonStyle = { borderColor: "color-mix(in srgb, var(--foreground) 9%, transparent)", background: "color-mix(in srgb, var(--foreground) 5%, transparent)" };

    if (node.type === CanvasNodeType.Video) {
        const fallback = <span aria-hidden="true" className="grid h-9 w-11 place-items-center rounded-[var(--r-sm)] border text-foreground/48" style={commonStyle}><CanvasVideoIcon className="size-3.5" /></span>;
        return <CanvasVideoPreviewImage node={node} alt="" width={44} height={36} loading="lazy" decoding="async" className={commonClass} style={commonStyle} fallback={fallback} />;
    }

    if (mediaSource && !failed) {
        return <img src={mediaSource} alt="" width={44} height={36} loading="lazy" decoding="async" className={commonClass} style={commonStyle} onError={() => setFailed(true)} />;
    }

    const textPreview = node.metadata?.previewContent || node.metadata?.composerContent || node.metadata?.prompt || node.metadata?.content;
    if (textPreview && (node.type === CanvasNodeType.Text || node.type === CanvasNodeType.Markdown || node.type === CanvasNodeType.Script)) {
        return (
            <span aria-hidden="true" className="line-clamp-3 h-9 w-11 overflow-hidden rounded-[var(--r-sm)] border px-1 py-0.5 text-[7px] leading-[10px] text-foreground/55" style={commonStyle}>
                {textPreview}
            </span>
        );
    }

    return (
        <span aria-hidden="true" className="grid h-9 w-11 place-items-center rounded-[var(--r-sm)] border text-foreground/48" style={groupColor ? { borderColor: `${groupColor}66`, background: `${groupColor}1c`, color: groupColor } : commonStyle}>
            {node.type === CanvasNodeType.Frame ? (
                <Folder className="size-3.5" />
            ) : node.type === CanvasNodeType.Image || node.type === CanvasNodeType.Panorama ? (
                <Image className="size-3.5" />
            ) : node.type === CanvasNodeType.Video ? (
                <CanvasVideoIcon className="size-3.5" />
            ) : node.type === CanvasNodeType.Audio ? (
                <AudioLines className="size-3.5" />
            ) : node.type === CanvasNodeType.Drawing ? (
                <Pencil className="size-3.5" />
            ) : (
                <FileText className="size-3.5" />
            )}
        </span>
    );
}

function fullTime(value?: string) {
    if (!value) return "时间未记录";
    return new Date(value).toLocaleString("zh-CN", { hour12: false });
}
