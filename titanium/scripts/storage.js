export const TASKS_STORAGE_KEY = "titanium.tasks";
export const SETTINGS_STORAGE_KEY = "titanium.settings";

export function readStoredValue(key, fallback, isValid) {
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) return { value: fallback, error: null, exists: false };

        const value = JSON.parse(raw);
        if (!isValid(value)) {
            return { value: fallback, error: "The saved data does not match Titanium's expected format.", exists: true };
        }
        return { value, error: null, exists: true };
    } catch (error) {
        const message = error instanceof SyntaxError
            ? "The saved data could not be read as JSON."
            : "Browser storage is currently unavailable.";
        return { value: fallback, error: message, exists: true };
    }
}

export function writeStoredValue(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return { ok: true, error: null };
    } catch {
        return { ok: false, error: "Browser storage could not save this change." };
    }
}
