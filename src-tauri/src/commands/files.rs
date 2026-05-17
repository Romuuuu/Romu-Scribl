use crate::models::script::{ScriptListItem, ScriptMetadata, ScriptStatus};
use chrono::Utc;
use std::fs;
use std::path::PathBuf;
use uuid::Uuid;

pub fn parse_script_file(content: &str) -> Option<(ScriptMetadata, String)> {
    if content.starts_with("---\n") || content.starts_with("---\r\n") {
        if let Some(end_idx) = content[4..].find("\n---") {
            let yaml_str = &content[4..4+end_idx];
            let mut body = &content[4+end_idx+4..];
            if body.starts_with("\r\n") { body = &body[2..]; } else if body.starts_with("\n") { body = &body[1..]; }
            
            if let Ok(meta) = serde_yaml::from_str::<ScriptMetadata>(yaml_str) {
                return Some((meta, body.to_string()));
            }
        }
    }
    None
}

pub fn generate_script_file(meta: &ScriptMetadata, body: &str) -> Result<String, String> {
    let yaml_str = serde_yaml::to_string(meta).map_err(|e| e.to_string())?;
    Ok(format!("---\n{}---\n{}", yaml_str, body))
}

/// Returns the scripts directory within the configured drive path.
fn scripts_dir(drive_path: &str) -> PathBuf {
    PathBuf::from(drive_path).join("Romu Scribl").join("Scripts")
}

/// Ensure required directories exist.
fn ensure_dirs(drive_path: &str) -> Result<(), String> {
    let scripts = scripts_dir(drive_path);
    fs::create_dir_all(&scripts)
        .map_err(|e| format!("Failed to create scripts directory: {}", e))?;
    Ok(())
}

fn visit_dirs(dir: &std::path::Path, cb: &mut dyn FnMut(&fs::DirEntry)) -> std::io::Result<()> {
    if dir.is_dir() {
        for entry in fs::read_dir(dir)? {
            let entry = entry?;
            let path = entry.path();
            if path.is_dir() {
                visit_dirs(&path, cb)?;
            } else {
                cb(&entry);
            }
        }
    }
    Ok(())
}

#[tauri::command]
pub fn list_scripts(drive_path: String) -> Result<Vec<ScriptListItem>, String> {
    ensure_dirs(&drive_path)?;
    let scripts_path = scripts_dir(&drive_path);
    let mut items = Vec::new();

    let mut cb = |entry: &fs::DirEntry| {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) == Some("md") {
            let content = fs::read_to_string(&path).unwrap_or_default();
            
            // Get relative path from scripts_path for the file_path field
            let relative_path = path.strip_prefix(&scripts_path)
                .map(|p| p.to_string_lossy().to_string())
                .unwrap_or_else(|_| path.to_string_lossy().to_string());

            if let Some((meta, _)) = parse_script_file(&content) {
                items.push(ScriptListItem {
                    id: meta.id,
                    title: meta.title,
                    status: meta.status,
                    updated_at: meta.updated_at,
                    word_count: meta.word_count,
                    file_path: relative_path,
                    deadline: meta.deadline,
                    category: meta.category,
                });
            } else {
                // Fallback for files without valid frontmatter
                let stem = path.file_stem().and_then(|s| s.to_str()).unwrap_or("untitled");
                let now = Utc::now();
                items.push(ScriptListItem {
                    id: Uuid::new_v4().to_string(),
                    title: stem.to_string(),
                    status: ScriptStatus::Draft,
                    updated_at: now,
                    word_count: 0,
                    file_path: relative_path,
                    deadline: None,
                    category: None,
                });
            }
        }
    };

    visit_dirs(&scripts_path, &mut cb).map_err(|e| format!("Failed to read scripts directory: {}", e))?;

    items.sort_by(|a, b| b.updated_at.cmp(&a.updated_at));
    Ok(items)
}

/// Read the full content of a script file.
#[tauri::command]
pub fn read_script(drive_path: String, file_path: String) -> Result<String, String> {
    let script_path = scripts_dir(&drive_path).join(&file_path);
    let content = fs::read_to_string(&script_path).map_err(|e| format!("Failed to read script: {}", e))?;
    if let Some((_, body)) = parse_script_file(&content) {
        Ok(body)
    } else {
        Ok(content)
    }
}

/// Write content to a script file, parsing and re-writing its frontmatter.
#[tauri::command]
pub fn write_script(
    drive_path: String,
    file_path: String,
    content: String,
) -> Result<(), String> {
    ensure_dirs(&drive_path)?;

    let script_path = scripts_dir(&drive_path).join(&file_path);
    
    // Ensure parent dir exists
    if let Some(parent) = script_path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create folder: {}", e))?;
    }
    
    let existing_content = fs::read_to_string(&script_path).unwrap_or_default();
    let mut meta = if let Some((m, _)) = parse_script_file(&existing_content) {
        m
    } else {
        ScriptMetadata {
            id: Uuid::new_v4().to_string(),
            title: file_path.replace(".md", ""),
            status: ScriptStatus::Draft,
            tags: Vec::new(),
            created_at: Utc::now(),
            updated_at: Utc::now(),
            word_count: 0,
            highlights: Vec::new(),
            deadline: None,
            category: None,
        }
    };

    meta.updated_at = Utc::now();
    meta.word_count = content.split_whitespace().count();

    let final_content = generate_script_file(&meta, &content)?;
    fs::write(&script_path, final_content).map_err(|e| format!("Failed to write script: {}", e))?;

    Ok(())
}

/// Create a new script with YAML frontmatter.
#[tauri::command]
pub fn create_script(drive_path: String, title: String) -> Result<ScriptListItem, String> {
    ensure_dirs(&drive_path)?;

    let id = Uuid::new_v4().to_string();
    let now = Utc::now();

    // Sanitize filename
    let safe_name: String = title
        .chars()
        .map(|c| if c.is_alphanumeric() || c == ' ' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    let file_name = format!("{}.md", safe_name.trim());

    let script_path = scripts_dir(&drive_path).join(&file_name);

    let metadata = ScriptMetadata {
        id: id.clone(),
        title: title.clone(),
        status: ScriptStatus::Draft,
        tags: Vec::new(),
        created_at: now,
        updated_at: now,
        word_count: 2, // "Script Title"
        highlights: Vec::new(),
        deadline: None,
        category: None,
    };

    let body_content = format!("# {}\n\n", title);
    let final_content = generate_script_file(&metadata, &body_content)?;

    fs::write(&script_path, final_content).map_err(|e| format!("Failed to create script: {}", e))?;

    Ok(ScriptListItem {
        id,
        title,
        status: ScriptStatus::Draft,
        updated_at: now,
        word_count: 2,
        file_path: file_name,
        deadline: None,
        category: None,
    })
}

/// Create a new folder
#[tauri::command]
pub fn create_folder(drive_path: String, folder_path: String) -> Result<(), String> {
    let path = scripts_dir(&drive_path).join(&folder_path);
    fs::create_dir_all(&path).map_err(|e| format!("Failed to create folder: {}", e))?;
    Ok(())
}

/// Delete a folder
#[tauri::command]
pub fn delete_folder(drive_path: String, folder_path: String) -> Result<(), String> {
    let path = scripts_dir(&drive_path).join(&folder_path);
    if path.exists() {
        fs::remove_dir_all(&path).map_err(|e| format!("Failed to delete folder: {}", e))?;
    }
    Ok(())
}

/// Move a script
#[tauri::command]
pub fn move_script(drive_path: String, current_path: String, new_path: String) -> Result<(), String> {
    let base = scripts_dir(&drive_path);
    let from = base.join(&current_path);
    let to = base.join(&new_path);
    
    if let Some(parent) = to.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create folder: {}", e))?;
    }
    
    fs::rename(&from, &to).map_err(|e| format!("Failed to move script: {}", e))?;
    Ok(())
}

/// Delete a script.
#[tauri::command]
pub fn delete_script(drive_path: String, file_path: String) -> Result<(), String> {
    let script_path = scripts_dir(&drive_path).join(&file_path);

    if script_path.exists() {
        fs::remove_file(&script_path)
            .map_err(|e| format!("Failed to delete script: {}", e))?;
    }

    Ok(())
}
