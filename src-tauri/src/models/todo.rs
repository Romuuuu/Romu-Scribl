use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

/// A single to-do item with support for recurring (daily) tasks.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TodoItem {
    /// Unique identifier
    pub id: String,
    /// Task text
    pub text: String,
    /// Whether the task is completed
    pub completed: bool,
    /// Whether this task recurs daily
    pub recurring: bool,
    /// The date this item belongs to (for daily reset)
    pub date: NaiveDate,
    /// Sort order
    pub order: usize,
}

/// Container for all to-do data, stored as a JSON file.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TodoData {
    pub items: Vec<TodoItem>,
    /// Last date the daily reset was performed
    pub last_reset_date: Option<NaiveDate>,
}

impl Default for TodoData {
    fn default() -> Self {
        Self {
            items: Vec::new(),
            last_reset_date: None,
        }
    }
}

/// A single day's productivity entry for the heatmap tracker.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HeatmapEntry {
    pub date: NaiveDate,
    /// Number of tasks completed on this day
    pub tasks_completed: usize,
    /// Number of scripts completed on this day
    pub scripts_completed: usize,
}

/// Heatmap data stored as a JSON file — tracks productivity over time.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HeatmapData {
    pub entries: Vec<HeatmapEntry>,
}

impl Default for HeatmapData {
    fn default() -> Self {
        Self {
            entries: Vec::new(),
        }
    }
}
