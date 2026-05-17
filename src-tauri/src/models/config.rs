use serde::{Deserialize, Serialize};

/// Application configuration stored in the app's config directory.
/// Contains the user-defined Google Drive sync path and UI preferences.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct AppConfig {
    /// The local Google Drive folder path for script storage
    pub drive_path: String,
    /// Editor font size in pixels
    pub editor_font_size: u32,
    /// UI theme: "dark" or "light"
    pub theme: String,
    /// Whether the sidebar is collapsed
    pub sidebar_collapsed: bool,
    /// Auto-save delay in milliseconds
    pub auto_save_delay_ms: u64,
    /// Apple ID for CalDAV Sync
    pub apple_id: String,
    /// Default deadline alert setting
    pub default_alert_time: String,
    /// Custom user accent color (hex)
    pub accent_color: String,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            drive_path: String::new(),
            editor_font_size: 16,
            theme: "dark".to_string(),
            sidebar_collapsed: false,
            auto_save_delay_ms: 500,
            apple_id: String::new(),
            default_alert_time: "1H".to_string(),
            accent_color: "#F97316".to_string(),
        }
    }
}
