import { useState } from "react";
import { useAppStore } from "../../stores/appStore";
import { useScripts } from "../../hooks/useScripts";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, Square, X } from "lucide-react";

export function TopBar() {
  const { currentView, isDirty, isSaving, activeScriptId, scripts } = useAppStore();
  const { createScript } = useScripts();
  const [showNewScript, setShowNewScript] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const appWindow = getCurrentWindow();

  const handleMinimize = () => appWindow.minimize();
  const handleMaximize = () => appWindow.toggleMaximize();
  const handleClose = () => appWindow.close();

  const activeScript = scripts.find((s) => s.id === activeScriptId);

  const handleCreateScript = async () => {
    if (!newTitle.trim()) return;
    const result = await createScript(newTitle.trim());
    if (result) {
      setNewTitle("");
      setShowNewScript(false);
    }
  };

  const viewTitles: Record<string, string> = {
    scripts: activeScript ? activeScript.title : "Romu Scribl",
    todos: "Daily To-Do",
    heatmap: "Productivity Heatmap",
    settings: "Settings",
  };

  return (
    <>
      <style>{`
        .window-control-btn {
          padding: 8px 12px;
          background: transparent;
          border: none;
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .window-control-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
        }
        .window-control-close:hover {
          background: #e81123 !important;
          color: white !important;
        }
      `}</style>
      <div 
        className="topbar" 
        data-tauri-drag-region 
        style={{ height: '40px', padding: '0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div 
          className="topbar-title" 
          data-tauri-drag-region 
          style={{ 
            pointerEvents: 'none', 
            paddingLeft: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px' 
          }}
        >
          <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
            {viewTitles[currentView] || "Romu Scribl"}
          </span>
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
            by Martin Creative Cloud
          </span>
          {currentView === "scripts" && activeScript && (
            <span
              style={{
                marginLeft: "8px",
                fontSize: "12px",
                color: "var(--color-text-muted)",
              }}
            >
              • {activeScript.word_count} words
            </span>
          )}
        </div>

        <div className="topbar-actions" style={{ height: '100%', display: 'flex', alignItems: 'center' }}>
          {/* Save status indicator */}
          {currentView === "scripts" && activeScriptId && (
            <span
              style={{
                fontSize: "12px",
                color: isSaving
                  ? "var(--color-accent)"
                  : isDirty
                  ? "var(--color-text-muted)"
                  : "var(--color-status-done)",
                marginRight: "16px",
              }}
            >
              {isSaving ? "Saving..." : isDirty ? "Unsaved" : "Saved"}
            </span>
          )}

          {/* New script button */}
          {currentView === "scripts" && !showNewScript && (
            <button
              className="btn-ghost"
              onClick={() => setShowNewScript(true)}
              style={{ fontSize: "13px", marginRight: "16px", pointerEvents: 'auto' }}
            >
              + New Script
            </button>
          )}

          {/* New script input */}
          {showNewScript && (
            <div style={{ display: "flex", gap: "6px", alignItems: "center", marginRight: "16px", pointerEvents: 'auto' }}>
              <input
                className="input-field"
                style={{ width: "200px", padding: "4px 10px", fontSize: "13px" }}
                placeholder="Script title..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateScript();
                  if (e.key === "Escape") {
                    setShowNewScript(false);
                    setNewTitle("");
                  }
                }}
                autoFocus
              />
              <button className="btn-primary" style={{ padding: "4px 12px", fontSize: "12px" }} onClick={handleCreateScript}>
                Create
              </button>
              <button
                className="btn-ghost"
                style={{ padding: "4px 8px", fontSize: "12px" }}
                onClick={() => {
                  setShowNewScript(false);
                  setNewTitle("");
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Window Controls */}
          <div className="window-controls" style={{ display: 'flex', height: '100%', pointerEvents: 'auto' }}>
            <button className="window-control-btn" onClick={handleMinimize}>
              <Minus size={16} />
            </button>
            <button className="window-control-btn" onClick={handleMaximize}>
              <Square size={14} />
            </button>
            <button className="window-control-btn window-control-close" onClick={handleClose}>
              <X size={16} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
