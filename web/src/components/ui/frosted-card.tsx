import { useState, type CSSProperties, type ReactNode } from "react";

type FrostedCardProps = {
    as?: "article" | "section" | "div";
    className?: string;
    style?: CSSProperties;
    selected?: boolean;
    children: ReactNode;
    [key: `data-${string}`]: string | number | boolean | undefined;
};

const BASE_STYLE: CSSProperties = {
    border: "1px solid rgba(148, 197, 255, 0.24)",
    borderRadius: 16,
    background: "linear-gradient(180deg, rgba(16, 30, 50, 0.50) 0%, rgba(9, 18, 32, 0.40) 100%)",
    backdropFilter: "blur(18px) saturate(135%)",
    WebkitBackdropFilter: "blur(18px) saturate(135%)",
    boxShadow: "0 10px 28px -14px rgba(2, 6, 14, 0.78), inset 0 1px 0 rgba(224, 242, 254, 0.16)",
    transition: "border-color 180ms ease, background 180ms ease, box-shadow 180ms ease",
};

const HOVER_STYLE: CSSProperties = {
    borderColor: "rgba(56, 189, 248, 0.58)",
    background: "linear-gradient(180deg, rgba(20, 38, 62, 0.62) 0%, rgba(11, 22, 38, 0.52) 100%)",
    boxShadow: "0 14px 32px -14px rgba(2, 6, 14, 0.82), 0 0 22px -8px rgba(56, 189, 248, 0.34), inset 0 1px 0 rgba(224, 242, 254, 0.22)",
};

const SELECTED_STYLE: CSSProperties = {
    borderColor: "rgba(56, 189, 248, 0.72)",
    boxShadow: "0 0 0 1px rgba(56, 189, 248, 0.36), 0 12px 30px -12px rgba(2, 6, 14, 0.82), inset 0 1px 0 rgba(224, 242, 254, 0.22)",
};

/**
 * 深蓝星空磨砂卡片组件：
 * 使用内联基础样式直接保证四周 1px 清晰边框与顶部高光，避免被全局 @layer !important 样式覆盖。
 */
export function FrostedCard({ as = "article", className = "", style, selected = false, children, ...rest }: FrostedCardProps) {
    const [hovered, setHovered] = useState(false);
    const Tag = as;
    return (
        <Tag
            {...rest}
            className={className}
            style={{
                ...BASE_STYLE,
                ...(hovered ? HOVER_STYLE : null),
                ...(selected ? SELECTED_STYLE : null),
                ...style,
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            {children}
        </Tag>
    );
}
