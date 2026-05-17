mod commands;
mod models;

use commands::config::{get_config, get_config_dir, is_first_launch, save_config};
use commands::files::{
    create_folder, create_script, delete_folder, delete_script, list_scripts, move_script,
    read_script, write_script,
};
use commands::metadata::{read_metadata, update_script_status, write_metadata};
use commands::todos::{
    add_todo, delete_todo, get_heatmap, get_todos, record_heatmap_event, save_todos, toggle_todo,
};

use commands::calendar::{
    save_apple_credentials, get_apple_credentials, remove_apple_credentials,
    verify_apple_credentials, push_calendar_event
};

use tauri::Manager;

#[tauri::command]
async fn close_splashscreen(window: tauri::Window) {
    // Close splashscreen
    if let Some(splashscreen) = window.get_webview_window("splashscreen") {
        splashscreen.close().unwrap();
    }
    // Show main window
    window.get_webview_window("main").unwrap().show().unwrap();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            // Config commands
            is_first_launch,
            get_config,
            save_config,
            get_config_dir,
            // File commands
            list_scripts,
            read_script,
            write_script,
            create_script,
            delete_script,
            create_folder,
            delete_folder,
            move_script,
            // Metadata commands
            read_metadata,
            write_metadata,
            update_script_status,
            // Todo commands
            get_todos,
            save_todos,
            add_todo,
            toggle_todo,
            delete_todo,
            // Heatmap commands
            get_heatmap,
            record_heatmap_event,
            // Calendar commands
            save_apple_credentials,
            get_apple_credentials,
            remove_apple_credentials,
            verify_apple_credentials,
            push_calendar_event,
            // Window commands
            close_splashscreen,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
