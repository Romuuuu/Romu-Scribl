import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useAppStore } from "./stores/appStore";
import { useConfig } from "./hooks/useConfig";
import { useScripts } from "./hooks/useScripts";

import { Sidebar } from "./components/layout/Sidebar";
import { TopBar } from "./components/layout/TopBar";
import { ScriptEditor } from "./components/editor/ScriptEditor";
import { Dashboard } from "./components/dashboard/Dashboard";
import { TodoList } from "./components/productivity/TodoList";
import { HeatmapTracker } from "./components/productivity/HeatmapTracker";
import { SettingsPanel } from "./components/settings/SettingsPanel";
import { SetupWizard } from "./components/settings/SetupWizard";

import "./App.css";

export default function App() {
  const { currentView, isFirstLaunch, config, activeScriptId } = useAppStore();
  const { checkFirstLaunch, loadConfig } = useConfig();
  const { loadScripts } = useScripts();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    async function init() {
      const firstLaunch = await checkFirstLaunch();
      if (!firstLaunch) {
        await loadConfig();
      }
      setIsInitializing(false);
      // Let React render briefly before closing splashscreen
      setTimeout(() => {
        invoke('close_splashscreen').catch(console.error);
      }, 500);
    }
    init();
  }, [checkFirstLaunch, loadConfig]);

  useEffect(() => {
    if (config?.drive_path && !isFirstLaunch) {
      loadScripts();
    }
    if (config?.accent_color) {
      document.documentElement.style.setProperty('--color-accent', config.accent_color);
    }
  }, [config?.drive_path, config?.accent_color, isFirstLaunch, loadScripts]);

  if (isInitializing) {
    return (
      <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center" }}>
        Loading Romu Scribl...
      </div>
    );
  }

  // Show Setup Wizard on first launch
  if (isFirstLaunch || !config?.drive_path) {
    return <SetupWizard />;
  }

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden", background: "var(--color-bg-primary)" }}>
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top Header */}
        <TopBar />

        {/* Dynamic View Content */}
        <div style={{ flex: 1, overflow: "auto", position: "relative" }}>
          {currentView === "scripts" && (activeScriptId ? <ScriptEditor /> : <Dashboard />)}
          {currentView === "todos" && <TodoList />}
          {currentView === "heatmap" && <HeatmapTracker />}
          {currentView === "settings" && <SettingsPanel />}
        </div>
      </main>
    </div>
  );
}
