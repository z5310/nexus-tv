import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { TopbarFeedbackButton } from "@/components/feedback/topbar-feedback-button";
import { WorkspaceAccountMenu } from "@/components/layout/workspace-account-menu";
import { WorkspaceTopBarExtensionSlot } from "@/components/layout/workspace-top-bar-extension";
import { useUserStore } from "@/stores/use-user-store";

export function WorkspaceTopBar({ sidebarOpen, onToggleSidebar }: { sidebarOpen: boolean; onToggleSidebar: () => void }) {
    const user = useUserStore((state) => state.user);

    return (
        <header className="app-workspace-topbar">
            <button type="button" className="app-workspace-mobile-menu app-workspace-topbar-icon-button" aria-label={sidebarOpen ? "收起侧栏" : "展开侧栏"} onClick={onToggleSidebar}>
                {sidebarOpen ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
            </button>
            <WorkspaceTopBarExtensionSlot />
            <div className="app-workspace-topbar-actions">
                {user ? <TopbarFeedbackButton /> : null}
                <WorkspaceAccountMenu />
            </div>
        </header>
    );
}
