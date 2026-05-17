import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { TodoData, TodoItem } from "../../types";
import { useAppStore } from "../../stores/appStore";

export function TodoList() {
  const { config } = useAppStore();
  const [todos, setTodos] = useState<TodoData>({ items: [], last_reset_date: null });
  const [newText, setNewText] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);

  const loadTodos = useCallback(async () => {
    if (!config?.drive_path) return;
    try {
      const result = await invoke<TodoData>("get_todos", {
        drivePath: config.drive_path,
      });
      setTodos(result);
    } catch (err) {
      console.error("Failed to load todos:", err);
    }
  }, [config?.drive_path]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const handleAdd = async () => {
    if (!newText.trim() || !config?.drive_path) return;
    try {
      await invoke<TodoItem>("add_todo", {
        drivePath: config.drive_path,
        text: newText.trim(),
        recurring: isRecurring,
      });
      setNewText("");
      setIsRecurring(false);

      // Record heatmap event
      await invoke("record_heatmap_event", {
        drivePath: config.drive_path,
        eventType: "task",
      });

      await loadTodos();
    } catch (err) {
      console.error("Failed to add todo:", err);
    }
  };

  const handleToggle = async (todoId: string) => {
    if (!config?.drive_path) return;
    try {
      const result = await invoke<TodoData>("toggle_todo", {
        drivePath: config.drive_path,
        todoId,
      });
      setTodos(result);
    } catch (err) {
      console.error("Failed to toggle todo:", err);
    }
  };

  const handleDelete = async (todoId: string) => {
    if (!config?.drive_path) return;
    try {
      const result = await invoke<TodoData>("delete_todo", {
        drivePath: config.drive_path,
        todoId,
      });
      setTodos(result);
    } catch (err) {
      console.error("Failed to delete todo:", err);
    }
  };

  const completedCount = todos.items.filter((i) => i.completed).length;
  const totalCount = todos.items.length;

  return (
    <div className="animate-fade-in" style={{ padding: "24px", maxWidth: "640px", margin: "0 auto" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "24px",
        }}
      >
        <h2 style={{ fontSize: "20px", fontWeight: 700, color: "var(--color-text-primary)" }}>
          Daily To-Do
        </h2>
        {totalCount > 0 && (
          <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
            {completedCount}/{totalCount} done
          </span>
        )}
      </div>

      {/* Add Todo */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "20px",
          alignItems: "center",
        }}
      >
        <input
          className="input-field"
          placeholder="Add a task..."
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "12px",
            color: "var(--color-text-secondary)",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            style={{ accentColor: "var(--color-accent)" }}
          />
          Daily
        </label>
        <button className="btn-primary" onClick={handleAdd} style={{ whiteSpace: "nowrap" }}>
          Add
        </button>
      </div>

      {/* Todo List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {todos.items.length === 0 ? (
          <div className="empty-state" style={{ padding: "48px 0" }}>
            <div className="empty-state-icon">✅</div>
            <div className="empty-state-title">All Clear</div>
            <div className="empty-state-desc">
              Add your first task to start tracking productivity.
            </div>
          </div>
        ) : (
          todos.items.map((item) => (
            <div key={item.id} className="todo-item">
              <button
                className={`todo-checkbox ${item.completed ? "checked" : ""}`}
                onClick={() => handleToggle(item.id)}
              >
                {item.completed && (
                  <span style={{ fontSize: "11px", color: "var(--color-text-inverse)" }}>✓</span>
                )}
              </button>
              <span className={`todo-text ${item.completed ? "completed" : ""}`}>
                {item.text}
              </span>
              {item.recurring && <span className="todo-badge">Daily</span>}
              <button
                className="btn-ghost"
                onClick={() => handleDelete(item.id)}
                style={{ padding: "2px 6px", fontSize: "12px", opacity: 0.5 }}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
