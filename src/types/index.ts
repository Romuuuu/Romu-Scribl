// ============================================
// Romu Scribl — TypeScript Type Definitions
// ============================================

/** Script workflow status in the Romu ecosystem */
export type ScriptStatus = "draft" | "done" | "recorded";

/** Application configuration */
export interface AppConfig {
  drive_path: string;
  editor_font_size: number;
  theme: "dark" | "light";
  sidebar_collapsed: boolean;
  auto_save_delay_ms: number;
  apple_id: string;
  default_alert_time: string;
  accent_color: string;
}

/** Color highlight in the script editor */
export interface Highlight {
  start: number;
  end: number;
  color: "red" | "blue" | "yellow" | "green";
}

/** Full script metadata (companion .json file) */
export interface ScriptMetadata {
  id: string;
  title: string;
  status: ScriptStatus;
  tags: string[];
  created_at: string;
  updated_at: string;
  word_count: number;
  highlights: Highlight[];
  deadline: string | null;
  category: string | null;
}

/** Lightweight script listing for sidebar */
export interface ScriptListItem {
  id: string;
  title: string;
  status: ScriptStatus;
  updated_at: string;
  word_count: number;
  file_path: string;
  deadline: string | null;
  category: string | null;
}

/** Todo item with recurring task support */
export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  recurring: boolean;
  date: string;
  order: number;
}

/** Todo data container */
export interface TodoData {
  items: TodoItem[];
  last_reset_date: string | null;
}

/** Single day heatmap entry */
export interface HeatmapEntry {
  date: string;
  tasks_completed: number;
  scripts_completed: number;
}

/** Heatmap data container */
export interface HeatmapData {
  entries: HeatmapEntry[];
}

/** Navigation views */
export type AppView = "scripts" | "todos" | "heatmap" | "settings";

/** Highlight color keys and their display info */
export const HIGHLIGHT_COLORS = {
  red: { label: "Emphasis", key: "1", bg: "rgba(255, 77, 106, 0.25)" },
  blue: { label: "Zoom / SFX", key: "2", bg: "rgba(77, 166, 255, 0.2)" },
  yellow: { label: "References", key: "3", bg: "rgba(255, 216, 77, 0.2)" },
  green: { label: "Custom", key: "4", bg: "rgba(77, 255, 136, 0.2)" },
} as const;
