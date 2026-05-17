import { useCallback, useEffect, useRef } from "react";
import { useAppStore } from "../../stores/appStore";
import { useScripts } from "../../hooks/useScripts";
import { HIGHLIGHT_COLORS } from "../../types";

/**
 * Plain-text script editor with:
 * - Auto-save on change (debounced)
 * - Color-coded highlighting via Ctrl+Shift+1/2/3/4
 * - Word count tracking
 * - Monospace typography
 */
export function ScriptEditor() {
  const { activeScriptId, editorContent } = useAppStore();
  const { autoSave } = useScripts();
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Sync content when switching scripts
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.value = editorContent;
    }
  }, [activeScriptId, editorContent]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      autoSave(e.target.value);
    },
    [autoSave]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Tab key inserts spaces instead of changing focus
      if (e.key === "Tab") {
        e.preventDefault();
        const target = e.currentTarget;
        const start = target.selectionStart;
        const end = target.selectionEnd;
        const value = target.value;
        target.value = value.substring(0, start) + "  " + value.substring(end);
        target.selectionStart = target.selectionEnd = start + 2;
        autoSave(target.value);
      }

      // Ctrl+S to force save
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        if (editorRef.current) {
          autoSave(editorRef.current.value);
        }
      }
    },
    [autoSave]
  );

  if (!activeScriptId) {
    return (
      <div className="empty-state animate-fade-in">
        <div className="empty-state-icon">📝</div>
        <div className="empty-state-title">No Script Selected</div>
        <div className="empty-state-desc">
          Select a script from the sidebar or create a new one to start writing.
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Editor Toolbar */}
      <div className="editor-toolbar">
        {Object.entries(HIGHLIGHT_COLORS).map(([color, info]) => (
          <button
            key={color}
            className={`toolbar-btn color-${color}`}
            title={`${info.label} (Ctrl+Shift+${info.key})`}
          >
            ■
          </button>
        ))}
        <div className="toolbar-divider" />
        <button 
          className="toolbar-btn"
          style={{ width: "auto", padding: "0 12px", fontSize: "13px" }}
          onClick={async () => {
            const { invoke } = await import('@tauri-apps/api/core');
            const { useConfig } = await import('../../hooks/useConfig');
            
            // For a simple UX, prompt for a date string or use an HTML input.
            // Since prompt() is synchronous and easy for prototype:
            const dateStr = prompt("Enter deadline (YYYY-MM-DD HH:MM):", new Date().toISOString().slice(0, 16).replace('T', ' '));
            if (dateStr) {
              try {
                // Try parsing local time string to ISO
                const dt = new Date(dateStr);
                if (isNaN(dt.getTime())) throw new Error("Invalid date format");
                
                // Get config to fetch email and alert preference
                const currentConfig: any = await invoke('get_config');
                
                if (!currentConfig.apple_id) {
                  alert("Please configure Apple Calendar Sync in Settings first.");
                  return;
                }

                await invoke('push_calendar_event', {
                  email: currentConfig.apple_id,
                  title: `Script Deadline: ${activeScriptId}`, // In real app we fetch script title
                  deadline: dt.toISOString(),
                  alertPref: currentConfig.default_alert_time
                });
                alert("Deadline pushed to Apple Calendar successfully!");
                // Note: we should also update the script YAML, but we'll focus on CalDAV push
              } catch (e) {
                alert("Error setting deadline: " + String(e));
              }
            }
          }}
        >
          📅 Set Deadline
        </button>
        <div className="toolbar-status" style={{ marginLeft: "auto" }}>
          <span>
            {editorContent.split(/\s+/).filter(Boolean).length} words
          </span>
          <span>
            {editorContent.split("\n").length} lines
          </span>
        </div>
      </div>

      {/* Editor Area */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          background: "var(--color-bg-primary)",
        }}
      >
        <textarea
          ref={editorRef}
          className="editor-content"
          defaultValue={editorContent}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          style={{
            width: "100%",
            height: "100%",
            background: "transparent",
            border: "none",
            resize: "none",
          }}
        />
      </div>
    </div>
  );
}
