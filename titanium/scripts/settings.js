import { SETTINGS_STORAGE_KEY, readStoredValue, writeStoredValue } from "./storage.js";

export const DEFAULT_COLORS = Object.freeze({ high: "#ef4444", medium: "#eab308", low: "#22c55e" });
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export function defaultSettings() {
    return { priorityColors: { ...DEFAULT_COLORS } };
}

export function isValidSettings(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (Object.keys(value).length !== 1 || !value.priorityColors || typeof value.priorityColors !== "object" || Array.isArray(value.priorityColors)) return false;
    const colors = value.priorityColors;
    return ["high", "medium", "low"].every((priority) => COLOR_PATTERN.test(colors[priority] || ""))
        && Object.keys(colors).every((priority) => ["high", "medium", "low"].includes(priority));
}

export function loadSettings() {
    return readStoredValue(SETTINGS_STORAGE_KEY, defaultSettings(), isValidSettings);
}

export function saveSettings(settings) {
    return writeStoredValue(SETTINGS_STORAGE_KEY, settings);
}

export function applyPriorityColors(settings) {
    for (const [priority, color] of Object.entries(settings.priorityColors)) {
        document.documentElement.style.setProperty(`--priority-${priority}`, color);
    }
}

export function withPriorityColor(settings, priority, color) {
    return { priorityColors: { ...settings.priorityColors, [priority]: color.toLowerCase() } };
}
