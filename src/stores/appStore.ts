import { create } from "zustand";
import type { AppConfig, AppView, ScriptListItem } from "../types";

interface AppState {
  // Navigation
  currentView: AppView;
  setCurrentView: (view: AppView) => void;

  // Sidebar
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Config
  config: AppConfig | null;
  setConfig: (config: AppConfig) => void;
  isFirstLaunch: boolean;
  setIsFirstLaunch: (value: boolean) => void;

  // Scripts
  scripts: ScriptListItem[];
  setScripts: (scripts: ScriptListItem[]) => void;
  activeScriptId: string | null;
  setActiveScriptId: (id: string | null) => void;

  // Editor
  editorContent: string;
  setEditorContent: (content: string) => void;
  isDirty: boolean;
  setIsDirty: (dirty: boolean) => void;
  isSaving: boolean;
  setIsSaving: (saving: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Navigation
  currentView: "scripts",
  setCurrentView: (view) => set({ currentView: view }),

  // Sidebar
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  // Config
  config: null,
  setConfig: (config) => set({ config }),
  isFirstLaunch: true,
  setIsFirstLaunch: (value) => set({ isFirstLaunch: value }),

  // Scripts
  scripts: [],
  setScripts: (scripts) => set({ scripts }),
  activeScriptId: null,
  setActiveScriptId: (id) => set({ activeScriptId: id }),

  // Editor
  editorContent: "",
  setEditorContent: (content) => set({ editorContent: content }),
  isDirty: false,
  setIsDirty: (dirty) => set({ isDirty: dirty }),
  isSaving: false,
  setIsSaving: (saving) => set({ isSaving: saving }),
}));
