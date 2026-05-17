
import { useScripts } from "../../hooks/useScripts";
import { PlusCircle, Folder, Trash2 } from "lucide-react";

export function Dashboard() {
  const { scripts, openScript, deleteScript } = useScripts();

  if (scripts.length === 0) {
    return (
      <div className="empty-state">
        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
          <h2 style={{ color: "var(--color-text-primary)", fontSize: "1.5rem", marginBottom: "0.5rem" }}>
            Welcome to Romu Scribl
          </h2>
          <p>Your creative journey starts here.</p>
        </div>
        <button
          className="btn-primary"
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1.5rem", fontSize: "1rem" }}
          onClick={() => {
            // Focus on new script input in topbar or handle here
            const newScriptBtn = document.querySelector('.topbar-actions .btn-ghost') as HTMLButtonElement;
            if (newScriptBtn) newScriptBtn.click();
          }}
        >
          <PlusCircle size={20} />
          Create New Script
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1.5rem" }}>My Scripts</h2>
      <div className="dashboard-grid">
        {scripts.map((script) => {
          const pathParts = script.file_path.replace(/\\/g, "/").split("/");
          const folder = pathParts.length > 1 ? pathParts.slice(0, -1).join("/") : "Root";
          
          return (
            <div key={script.id} className="script-card" onClick={() => openScript(script)}>
              <div className="script-card-header">
                <div className="script-card-title">{script.title}</div>
                <button 
                  className="btn-ghost" 
                  style={{ padding: "4px", color: "var(--color-text-muted)" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Are you sure you want to delete "${script.title}"?`)) {
                      deleteScript(script.file_path);
                    }
                  }}
                  title="Delete script"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              
              <div className="script-card-meta">
                <Folder size={14} />
                <span>{folder}</span>
              </div>
              
              {(script.category || (script as any).tags?.length > 0) && (
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "auto" }}>
                  {script.category && (
                    <span className="tag-badge" style={{ color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                      {script.category}
                    </span>
                  )}
                  {/* Since tags aren't in ScriptListItem by default, we can add them to Rust later if needed, but for now we show category */}
                </div>
              )}
              
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.5rem" }}>
                Last updated: {new Date(script.updated_at).toLocaleDateString()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
