import { useAppStore } from "../../stores/appStore";
import { useScripts } from "../../hooks/useScripts";
import type { AppView, ScriptStatus } from "../../types";
import { FileText, CheckSquare, BarChart2, Settings } from "lucide-react";
import React from "react";

const NAV_ITEMS: { view: AppView; label: string; icon: React.ElementType }[] = [
  { view: "scripts", label: "Scripts", icon: FileText },
  { view: "todos", label: "To-Do", icon: CheckSquare },
  { view: "heatmap", label: "Heatmap", icon: BarChart2 },
  { view: "settings", label: "Settings", icon: Settings },
];

function statusClass(status: ScriptStatus): string {
  return `status-dot ${status}`;
}

export function Sidebar() {
  const { currentView, setCurrentView, sidebarCollapsed, toggleSidebar } =
    useAppStore();
  const { scripts, activeScriptId, openScript } = useScripts();

  return (
    <aside className={`sidebar no-select ${sidebarCollapsed ? "collapsed" : ""}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">R</div>
          {!sidebarCollapsed && <span>Romu Scribl</span>}
        </div>
        <button
          className="sidebar-toggle"
          onClick={toggleSidebar}
          title="Toggle sidebar (Ctrl+\\)"
        >
          {sidebarCollapsed ? "▶" : "◀"}
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            className={`sidebar-nav-item ${currentView === item.view ? "active" : ""}`}
            onClick={() => setCurrentView(item.view)}
            title={item.label}
          >
            <span className="sidebar-nav-icon">
              <item.icon size={18} />
            </span>
            {!sidebarCollapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Script List (only when on scripts view and not collapsed) */}
      {currentView === "scripts" && !sidebarCollapsed && (
        <>
          <div className="sidebar-section-title">Recent Scripts</div>
          <div className="sidebar-script-list">
            {scripts.length === 0 ? (
              <div
                style={{
                  padding: "12px",
                  fontSize: "12px",
                  color: "var(--color-text-muted)",
                }}
              >
                No scripts yet. Create one to get started.
              </div>
            ) : (
              scripts.map((script) => (
                <button
                  key={script.id}
                  className={`sidebar-script-item ${
                    activeScriptId === script.id ? "active" : ""
                  }`}
                  onClick={() => openScript(script)}
                  title={`${script.title} — ${script.status}`}
                >
                  <span className={statusClass(script.status)} />
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      flex: 1,
                    }}
                  >
                    {script.title}
                  </span>
                </button>
              ))
            )}
          </div>
        </>
      )}
    </aside>
  );
}
