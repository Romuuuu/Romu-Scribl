use crate::models::script::{ScriptMetadata, ScriptStatus};
use crate::commands::files::{parse_script_file, generate_script_file};
use std::fs;
use std::path::PathBuf;

fn script_path(drive_path: &str, file_stem: &str) -> PathBuf {
    PathBuf::from(drive_path).join("Romu Scribl").join("Scripts").join(format!("{}.md", file_stem))
}

/// Read metadata for a specific script by its file stem.
#[tauri::command]
pub fn read_metadata(drive_path: String, file_stem: String) -> Result<ScriptMetadata, String> {
    let path = script_path(&drive_path, &file_stem);
    let content = fs::read_to_string(&path).map_err(|e| format!("Failed to read script: {}", e))?;

    if let Some((meta, _)) = parse_script_file(&content) {
        Ok(meta)
    } else {
        Err("Failed to parse script frontmatter".to_string())
    }
}

/// Write/update metadata for a specific script (rewrites the file with updated frontmatter).
#[tauri::command]
pub fn write_metadata(
    drive_path: String,
    file_stem: String,
    metadata: ScriptMetadata,
) -> Result<(), String> {
    let path = script_path(&drive_path, &file_stem);
    let content = fs::read_to_string(&path).unwrap_or_default();
    
    let body = if let Some((_, b)) = parse_script_file(&content) {
        b
    } else {
        content
    };

    let new_content = generate_script_file(&metadata, &body)?;
    fs::write(&path, new_content).map_err(|e| format!("Failed to write script: {}", e))?;

    Ok(())
}

/// Update only the status field of a script's metadata.
#[tauri::command]
pub fn update_script_status(
    drive_path: String,
    file_stem: String,
    status: ScriptStatus,
) -> Result<ScriptMetadata, String> {
    let mut meta = read_metadata(drive_path.clone(), file_stem.clone())?;
    meta.status = status;
    meta.updated_at = chrono::Utc::now();
    write_metadata(drive_path, file_stem, meta.clone())?;
    Ok(meta)
}
