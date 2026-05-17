import { useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { useConfig } from "../../hooks/useConfig";
import type { AppConfig } from "../../types";

export function SetupWizard() {
  const { saveConfig } = useConfig();
  const [selectedPath, setSelectedPath] = useState("");
  const [step, setStep] = useState(0);

  const handleSelectFolder = async () => {
    try {
      const selected = await open({ directory: true, multiple: false, title: "Select your Google Drive folder" });
      if (selected) {
        setSelectedPath(selected as string);
        setStep(1);
      }
    } catch (err) { console.error("Failed to select folder:", err); }
  };

  const handleFinish = async () => {
    const config: AppConfig = {
      drive_path: selectedPath,
      editor_font_size: 16,
      theme: "dark",
      sidebar_collapsed: false,
      auto_save_delay_ms: 500,
    };
    await saveConfig(config);
  };

  return (
    <div className="setup-wizard">
      <div className="setup-card">
        <div className="setup-logo">R</div>
        <h1 style={{ textAlign: "center", fontSize: "22px", fontWeight: 700, marginBottom: "8px" }}>
          Welcome to Romu Scribl
        </h1>
        <p style={{ textAlign: "center", fontSize: "14px", color: "var(--color-text-secondary)", marginBottom: "32px" }}>
          Ultra-lightweight scriptwriting for creators
        </p>

        {step === 0 && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginBottom: "20px", lineHeight: 1.7 }}>
              Select your local Google Drive folder to sync scripts. All files are stored locally — Google Drive handles cloud sync.
            </p>
            <button className="btn-primary" onClick={handleSelectFolder} style={{ width: "100%", padding: "12px", fontSize: "15px" }}>
              Select Google Drive Folder
            </button>
          </div>
        )}

        {step === 1 && (
          <div>
            <div style={{ background: "var(--color-bg-elevated)", borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "var(--color-text-primary)", wordBreak: "break-all" }}>
              📁 {selectedPath}
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button className="btn-ghost" onClick={() => setStep(0)} style={{ flex: 1 }}>
                Change
              </button>
              <button className="btn-primary" onClick={handleFinish} style={{ flex: 2 }}>
                Start Writing ✨
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
