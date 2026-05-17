import { invoke } from "@tauri-apps/api/core";
import { useCallback } from "react";
import type { AppConfig } from "../types";
import { useAppStore } from "../stores/appStore";

/**
 * Hook for config IPC operations.
 * Reads/writes config via Tauri Rust backend.
 */
export function useConfig() {
  const { config, setConfig, setIsFirstLaunch } = useAppStore();

  const checkFirstLaunch = useCallback(async () => {
    try {
      const result = await invoke<boolean>("is_first_launch");
      setIsFirstLaunch(result);
      return result;
    } catch (err) {
      console.error("Failed to check first launch:", err);
      return true;
    }
  }, [setIsFirstLaunch]);

  const loadConfig = useCallback(async () => {
    try {
      const result = await invoke<AppConfig>("get_config");
      setConfig(result);
      return result;
    } catch (err) {
      console.error("Failed to load config:", err);
      return null;
    }
  }, [setConfig]);

  const saveConfig = useCallback(
    async (newConfig: AppConfig) => {
      try {
        const safeConfig = Object.assign(
          {
            apple_id: "",
            default_alert_time: "NONE",
            editor_font_size: 16,
            auto_save_delay_ms: 1000,
            accent_color: "#F97316",
          },
          config || {},
          newConfig
        ) as AppConfig;

        await invoke("save_config", { config: safeConfig });
        setConfig(safeConfig);
        setIsFirstLaunch(false); // ปิดหน้า Onboarding ทันที
      } catch (err) {
        console.error("Failed to save config:", err);
      }
    },
    [config, setConfig, setIsFirstLaunch]
  );

  const getConfigDir = useCallback(async () => {
    try {
      return await invoke<string>("get_config_dir");
    } catch (err) {
      console.error("Failed to get config dir:", err);
      return null;
    }
  }, []);

  return {
    config,
    checkFirstLaunch,
    loadConfig,
    saveConfig,
    getConfigDir,
  };
}