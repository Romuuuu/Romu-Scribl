use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

/// Status of a script in the Romu ecosystem workflow.
/// Scripts move through: Draft → Done → Recorded (by Romu Sync).
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum ScriptStatus {
    Draft,
    Done,
    Recorded,
}

impl Default for ScriptStatus {
    fn default() -> Self {
        Self::Draft
    }
}

/// Color highlight entry for a text range in the script editor.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Highlight {
    /// Start offset in the text
    pub start: usize,
    /// End offset in the text
    pub end: usize,
    /// Color key: "red", "blue", "yellow", "green"
    pub color: String,
}

/// Metadata companion file (.json) for each script (.md).
/// Stores status, tags, timestamps, and editor state.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScriptMetadata {
    /// Unique identifier
    pub id: String,
    /// Display title
    pub title: String,
    /// Current workflow status
    pub status: ScriptStatus,
    /// User-defined tags for categorization
    pub tags: Vec<String>,
    /// Creation timestamp
    pub created_at: DateTime<Utc>,
    /// Last modification timestamp
    pub updated_at: DateTime<Utc>,
    /// Word count (updated on save)
    pub word_count: usize,
    /// Color highlights applied in the editor
    pub highlights: Vec<Highlight>,
    /// Optional deadline for the script
    pub deadline: Option<DateTime<Utc>>,
    /// Optional category for the script
    pub category: Option<String>,
}

/// Lightweight script listing entry returned for sidebar display.
/// Avoids loading full content for performance.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScriptListItem {
    pub id: String,
    pub title: String,
    pub status: ScriptStatus,
    pub updated_at: DateTime<Utc>,
    pub word_count: usize,
    pub file_path: String,
    pub deadline: Option<DateTime<Utc>>,
    pub category: Option<String>,
}
