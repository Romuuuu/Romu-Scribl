import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { HeatmapData } from "../../types";
import { useAppStore } from "../../stores/appStore";

export function HeatmapTracker() {
  const { config } = useAppStore();
  const [heatmap, setHeatmap] = useState<HeatmapData>({ entries: [] });

  const loadHeatmap = useCallback(async () => {
    if (!config?.drive_path) return;
    try {
      const result = await invoke<HeatmapData>("get_heatmap", { drivePath: config.drive_path });
      setHeatmap(result);
    } catch (err) { console.error("Failed to load heatmap:", err); }
  }, [config?.drive_path]);

  useEffect(() => { loadHeatmap(); }, [loadHeatmap]);

  const today = new Date();
  const cells: { date: string; level: number }[] = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const entry = heatmap.entries.find((e) => e.date === dateStr);
    const total = entry ? entry.tasks_completed + entry.scripts_completed * 3 : 0;
    let level = 0;
    if (total >= 10) level = 4;
    else if (total >= 6) level = 3;
    else if (total >= 3) level = 2;
    else if (total >= 1) level = 1;
    cells.push({ date: dateStr, level });
  }

  const weeks: typeof cells[] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const totalTasks = heatmap.entries.reduce((s, e) => s + e.tasks_completed, 0);
  const totalScripts = heatmap.entries.reduce((s, e) => s + e.scripts_completed, 0);
  const activeDays = heatmap.entries.filter((e) => e.tasks_completed > 0 || e.scripts_completed > 0).length;

  return (
    <div className="animate-fade-in" style={{ padding: "24px", maxWidth: "900px", margin: "0 auto" }}>
      <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "24px" }}>Productivity Heatmap</h2>
      <div style={{ display: "flex", gap: "32px", marginBottom: "24px", flexWrap: "wrap" }}>
        {[["Tasks Completed", totalTasks], ["Scripts Written", totalScripts], ["Active Days", activeDays]].map(([label, val]) => (
          <div key={String(label)} style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border-subtle)", borderRadius: "10px", padding: "16px 24px" }}>
            <div style={{ fontSize: "28px", fontWeight: 700, color: "var(--color-accent)" }}>{val}</div>
            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginTop: "4px" }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "var(--color-bg-surface)", borderRadius: "12px", padding: "20px", border: "1px solid var(--color-border-subtle)", overflowX: "auto" }}>
        <div style={{ display: "flex", gap: "3px" }}>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
              {week.map((cell, ci) => (
                <div key={ci} className={`heatmap-cell ${cell.level > 0 ? `level-${cell.level}` : ""}`} title={`${cell.date}: Level ${cell.level}`} />
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "12px", justifyContent: "flex-end" }}>
          <span style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>Less</span>
          {[0,1,2,3,4].map(l => <div key={l} className={`heatmap-cell ${l > 0 ? `level-${l}` : ""}`} style={{ width: 10, height: 10 }} />)}
          <span style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>More</span>
        </div>
      </div>
    </div>
  );
}
