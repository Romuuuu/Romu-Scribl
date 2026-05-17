import { invoke } from "@tauri-apps/api/core";
import { useCallback, useRef } from "react";
import type { ScriptListItem } from "../types";
import { useAppStore } from "../stores/appStore";

/**
 * Hook for script file IPC operations.
 * Handles CRUD operations and auto-save with debouncing.
 */
export function useScripts() {
  const {
    config,
    scripts,
    setScripts,
    activeScriptId,
    setActiveScriptId,
    editorContent,
    setEditorContent,
    setIsDirty,
    setIsSaving,
  } = useAppStore();

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadScripts = useCallback(async () => {
    if (!config?.drive_path) return;
    try {
      const result = await invoke<ScriptListItem[]>("list_scripts", {
        drivePath: config.drive_path,
      });
      setScripts(result);
    } catch (err) {
      console.error("Failed to load scripts:", err);
    }
  }, [config?.drive_path, setScripts]);

  const openScript = useCallback(
    async (script: ScriptListItem) => {
      try {
        const content = await invoke<string>("read_script", {
          drivePath: config?.drive_path,
          filePath: script.file_path,
        });
        setActiveScriptId(script.id);
        setEditorContent(content);
        setIsDirty(false);
      } catch (err) {
        console.error("Failed to open script:", err);
      }
    },
    [setActiveScriptId, setEditorContent, setIsDirty]
  );

  const saveScript = useCallback(
    async (content: string) => {
      if (!config?.drive_path || !activeScriptId) return;

      const activeScript = scripts.find((s) => s.id === activeScriptId);
      if (!activeScript) return;

      try {
        await invoke("write_script", {
          drivePath: config.drive_path,
          filePath: activeScript.file_path,
          content,
        });
        setIsDirty(false);
        // Refresh script list to get updated metadata
        await loadScripts();
      } catch (err) {
        console.error("Failed to save script:", err);
      } finally {
        setIsSaving(false);
      }
    },
    [config?.drive_path, activeScriptId, scripts, setIsSaving, setIsDirty, loadScripts]
  );

  const autoSave = useCallback(
    (content: string) => {
      setEditorContent(content);
      setIsDirty(true);

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }

      const delay = config?.auto_save_delay_ms ?? 500;
      saveTimerRef.current = setTimeout(() => {
        saveScript(content);
      }, delay);
    },
    [config?.auto_save_delay_ms, setEditorContent, setIsDirty, saveScript]
  );

  const createScript = useCallback(
    async (title: string) => {
      if (!config?.drive_path) return null;
      try {
        const result = await invoke<ScriptListItem>("create_script", {
          drivePath: config.drive_path,
          title,
        });
        await loadScripts();
        return result;
      } catch (err) {
        console.error("Failed to create script:", err);
        return null;
      }
    },
    [config?.drive_path, loadScripts]
  );

  const deleteScript = useCallback(
    async (filePath: string) => {
      if (!config?.drive_path) return;
      try {
        await invoke("delete_script", {
          drivePath: config.drive_path,
          filePath,
        });
        if (activeScriptId) {
          const deletedScript = scripts.find((s) => s.id === activeScriptId);
          if (deletedScript) {
            setActiveScriptId(null);
            setEditorContent("");
          }
        }
        await loadScripts();
      } catch (err) {
        console.error("Failed to delete script:", err);
      }
    },
    [config?.drive_path, activeScriptId, scripts, setActiveScriptId, setEditorContent, loadScripts]
  );

  const createFolder = useCallback(
    async (folderPath: string) => {
      if (!config?.drive_path) return;
      try {
        await invoke("create_folder", { drivePath: config.drive_path, folderPath });
        await loadScripts();
      } catch (err) {
        console.error("Failed to create folder:", err);
      }
    },
    [config?.drive_path, loadScripts]
  );

  const deleteFolder = useCallback(
    async (folderPath: string) => {
      if (!config?.drive_path) return;
      try {
        await invoke("delete_folder", { drivePath: config.drive_path, folderPath });
        await loadScripts();
      } catch (err) {
        console.error("Failed to delete folder:", err);
      }
    },
    [config?.drive_path, loadScripts]
  );

  const moveScript = useCallback(
    async (currentPath: string, newPath: string) => {
      if (!config?.drive_path) return;
      try {
        await invoke("move_script", { drivePath: config.drive_path, currentPath, newPath });
        await loadScripts();
      } catch (err) {
        console.error("Failed to move script:", err);
      }
    },
    [config?.drive_path, loadScripts]
  );

  return {
    scripts,
    activeScriptId,
    editorContent,
    loadScripts,
    openScript,
    saveScript,
    autoSave,
    createScript,
    deleteScript,
    createFolder,
    deleteFolder,
    moveScript,
  };
}
