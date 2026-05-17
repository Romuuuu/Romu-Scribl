import { open } from "@tauri-apps/plugin-dialog";
import { useConfig } from "../../hooks/useConfig";

export function SettingsPanel() {
  const { config, saveConfig } = useConfig();

  const handleChangePath = async () => {
    try {
      const selected = await open({ directory: true, multiple: false, title: "Select Google Drive Folder" });
      if (selected && config) {
        const newConfig = { ...config, drive_path: selected as string };
        await saveConfig(newConfig);
      }
    } catch (err) { console.error("Failed to select folder:", err); }
  };

  const handleFontSize = (delta: number) => {
    if (!config) return;
    const newSize = Math.max(12, Math.min(24, config.editor_font_size + delta));
    const newConfig = { ...config, editor_font_size: newSize };
    saveConfig(newConfig);
  };

  if (!config) return null;

  return (
    <div className="animate-fade-in" style={{ padding: "24px", maxWidth: "640px", margin: "0 auto" }}>
      <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "24px" }}>Settings</h2>

      <div className="settings-section">
        <div className="settings-label">Google Drive Sync Path</div>
        <div className="settings-value">
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {config.drive_path || "Not configured"}
          </span>
          <button className="btn-ghost" onClick={handleChangePath}>Change</button>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-label">Editor Font Size</div>
        <div className="settings-value">
          <span>{config.editor_font_size}px</span>
          <div style={{ display: "flex", gap: "4px" }}>
            <button className="btn-ghost" onClick={() => handleFontSize(-1)}>−</button>
            <button className="btn-ghost" onClick={() => handleFontSize(1)}>+</button>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-label">Auto-Save Delay</div>
        <div className="settings-value">
          <span>{config.auto_save_delay_ms}ms</span>
        </div>
      </div>

      <div className="settings-section" style={{ borderBottom: "none" }}>
        <div className="settings-label">Apple Calendar Sync (CalDAV)</div>
        <div className="settings-value" style={{ flexDirection: "column", alignItems: "flex-start", gap: "12px", width: "100%" }}>
          <div style={{ display: "flex", gap: "12px", width: "100%" }}>
            <input
              type="email"
              placeholder="Apple ID Email"
              value={config.apple_id || ""}
              onChange={(e) => {
                const newConfig = { ...config, apple_id: e.target.value };
                saveConfig(newConfig);
              }}
              style={{
                flex: 1, padding: "8px 12px", borderRadius: "8px",
                border: "1px solid var(--color-border)", background: "var(--color-bg-elevated)", color: "var(--color-text)"
              }}
            />
            <input
              type="password"
              id="app_password"
              placeholder="App-Specific Password"
              style={{
                flex: 1, padding: "8px 12px", borderRadius: "8px",
                border: "1px solid var(--color-border)", background: "var(--color-bg-elevated)", color: "var(--color-text)"
              }}
            />
          </div>
          <div style={{ display: "flex", gap: "12px", width: "100%", alignItems: "center" }}>
            <button className="btn-primary" onClick={async () => {
              const { invoke } = await import('@tauri-apps/api/core');
              const pwd = (document.getElementById("app_password") as HTMLInputElement).value;
              try {
                const verified = await invoke('verify_apple_credentials', { email: config.apple_id, appPassword: pwd });
                if (verified) {
                  await invoke('save_apple_credentials', { email: config.apple_id, appPassword: pwd });
                  alert("Apple Calendar connected and saved to OS Keychain!");
                  (document.getElementById("app_password") as HTMLInputElement).value = "";
                }
              } catch (e) {
                alert("Failed to connect: " + String(e));
              }
            }}>
              Connect iCloud
            </button>
            <select
              value={config.default_alert_time}
              onChange={(e) => {
                const newConfig = { ...config, default_alert_time: e.target.value };
                saveConfig(newConfig);
              }}
              style={{
                padding: "8px 12px", borderRadius: "8px",
                border: "1px solid var(--color-border)", background: "var(--color-bg-elevated)", color: "var(--color-text)"
              }}
            >
              <option value="30M">Alert: 30 Mins Before</option>
              <option value="1H">Alert: 1 Hour Before</option>
              <option value="5H">Alert: 5 Hours Before</option>
              <option value="1D">Alert: 1 Day Before</option>
              <option value="7D">Alert: 7 Days Before</option>
              <option value="NONE">Alert: None</option>
            </select>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-label">Accent Color</div>
        <div className="settings-value">
          <input
            type="color"
            value={config.accent_color || "#f0a030"}
            onChange={(e) => {
              const newConfig = { ...config, accent_color: e.target.value };
              saveConfig(newConfig);
            }}
            style={{
              width: "40px",
              height: "40px",
              padding: "0",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              background: "transparent",
            }}
          />
        </div>
      </div>

      <div className="settings-section" style={{ borderBottom: "none", marginTop: "24px" }}>
        <div className="settings-label">About</div>
        <div style={{ fontSize: "13px", color: "var(--color-text-secondary)", lineHeight: 1.8 }}>
          <strong style={{ color: "var(--color-accent)" }}>Romu Scribl</strong> v0.1.0<br />
          Part of the Romu Creative Suite<br />
          Zero-overhead scriptwriting & productivity app<br />
          <span style={{ color: "var(--color-text-muted)", fontSize: "11px", marginTop: "8px", display: "block" }}>
            Developed by Martin Creative Cloud
          </span>
        </div>
      </div>
    </div>
  );
}