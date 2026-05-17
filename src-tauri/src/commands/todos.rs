use crate::models::todo::{HeatmapData, HeatmapEntry, TodoData, TodoItem};
use chrono::Local;
use std::fs;
use std::path::PathBuf;
use uuid::Uuid;

/// Returns the path to the todos data file.
fn todos_path(drive_path: &str) -> PathBuf {
    PathBuf::from(drive_path)
        .join("Romu Scribl")
        .join("Data")
        .join("todos.json")
}

/// Returns the path to the heatmap data file.
fn heatmap_path(drive_path: &str) -> PathBuf {
    PathBuf::from(drive_path)
        .join("Romu Scribl")
        .join("Data")
        .join("heatmap.json")
}

/// Ensure the Data directory exists.
fn ensure_data_dir(drive_path: &str) -> Result<(), String> {
    let data_dir = PathBuf::from(drive_path).join("Romu Scribl").join("Data");
    fs::create_dir_all(&data_dir).map_err(|e| format!("Failed to create data directory: {}", e))?;
    Ok(())
}

/// Load todos from disk. Performs daily reset for recurring tasks.
#[tauri::command]
pub fn get_todos(drive_path: String) -> Result<TodoData, String> {
    ensure_data_dir(&drive_path)?;
    let path = todos_path(&drive_path);

    if !path.exists() {
        return Ok(TodoData::default());
    }

    let content = fs::read_to_string(&path).map_err(|e| format!("Failed to read todos: {}", e))?;

    let mut data: TodoData =
        serde_json::from_str(&content).map_err(|e| format!("Failed to parse todos: {}", e))?;

    // Daily reset: if the date has changed, reset recurring tasks
    let today = Local::now().date_naive();
    if data.last_reset_date != Some(today) {
        for item in &mut data.items {
            if item.recurring {
                item.completed = false;
                item.date = today;
            }
        }
        data.last_reset_date = Some(today);

        // Auto-save after reset
        let content = serde_json::to_string_pretty(&data)
            .map_err(|e| format!("Failed to serialize todos: {}", e))?;
        fs::write(&path, content).map_err(|e| format!("Failed to write todos: {}", e))?;
    }

    Ok(data)
}

/// Save the complete todo data to disk.
#[tauri::command]
pub fn save_todos(drive_path: String, data: TodoData) -> Result<(), String> {
    ensure_data_dir(&drive_path)?;
    let path = todos_path(&drive_path);

    let content = serde_json::to_string_pretty(&data)
        .map_err(|e| format!("Failed to serialize todos: {}", e))?;

    fs::write(&path, content).map_err(|e| format!("Failed to write todos: {}", e))?;

    Ok(())
}

/// Add a new todo item.
#[tauri::command]
pub fn add_todo(drive_path: String, text: String, recurring: bool) -> Result<TodoItem, String> {
    let mut data = get_todos(drive_path.clone())?;

    let today = Local::now().date_naive();
    let order = data.items.len();

    let item = TodoItem {
        id: Uuid::new_v4().to_string(),
        text,
        completed: false,
        recurring,
        date: today,
        order,
    };

    data.items.push(item.clone());
    save_todos(drive_path, data)?;

    Ok(item)
}

/// Toggle a todo item's completed status.
#[tauri::command]
pub fn toggle_todo(drive_path: String, todo_id: String) -> Result<TodoData, String> {
    let mut data = get_todos(drive_path.clone())?;

    if let Some(item) = data.items.iter_mut().find(|i| i.id == todo_id) {
        item.completed = !item.completed;
    }

    save_todos(drive_path, data.clone())?;
    Ok(data)
}

/// Delete a todo item.
#[tauri::command]
pub fn delete_todo(drive_path: String, todo_id: String) -> Result<TodoData, String> {
    let mut data = get_todos(drive_path.clone())?;
    data.items.retain(|i| i.id != todo_id);
    save_todos(drive_path, data.clone())?;
    Ok(data)
}

/// Get the heatmap data for the productivity tracker.
#[tauri::command]
pub fn get_heatmap(drive_path: String) -> Result<HeatmapData, String> {
    ensure_data_dir(&drive_path)?;
    let path = heatmap_path(&drive_path);

    if !path.exists() {
        return Ok(HeatmapData::default());
    }

    let content =
        fs::read_to_string(&path).map_err(|e| format!("Failed to read heatmap: {}", e))?;

    serde_json::from_str(&content).map_err(|e| format!("Failed to parse heatmap: {}", e))
}

/// Record a productivity event (task or script completed) in the heatmap.
#[tauri::command]
pub fn record_heatmap_event(drive_path: String, event_type: String) -> Result<HeatmapData, String> {
    ensure_data_dir(&drive_path)?;
    let mut data = get_heatmap(drive_path.clone())?;

    let today = Local::now().date_naive();

    // Find or create today's entry
    let entry = data.entries.iter_mut().find(|e| e.date == today);

    match entry {
        Some(entry) => match event_type.as_str() {
            "task" => entry.tasks_completed += 1,
            "script" => entry.scripts_completed += 1,
            _ => {}
        },
        None => {
            let mut new_entry = HeatmapEntry {
                date: today,
                tasks_completed: 0,
                scripts_completed: 0,
            };
            match event_type.as_str() {
                "task" => new_entry.tasks_completed = 1,
                "script" => new_entry.scripts_completed = 1,
                _ => {}
            }
            data.entries.push(new_entry);
        }
    }

    let path = heatmap_path(&drive_path);
    let content = serde_json::to_string_pretty(&data)
        .map_err(|e| format!("Failed to serialize heatmap: {}", e))?;
    fs::write(&path, content).map_err(|e| format!("Failed to write heatmap: {}", e))?;

    Ok(data)
}
