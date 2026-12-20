const PRIORITIES = new Set(["high", "medium", "low"]);
const DATE_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export function isValidDateTime(value) {
    if (typeof value !== "string" || !DATE_TIME_PATTERN.test(value)) return false;
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return false;
    return toLocalDateTimeValue(date) === value;
}

export function toLocalDateTimeValue(date) {
    const pad = (part) => String(part).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function isValidTask(task) {
    if (!task || typeof task !== "object" || Array.isArray(task)) return false;
    const allowedKeys = ["id", "name", "description", "priority", "start", "end"];
    if (Object.keys(task).some((key) => !allowedKeys.includes(key)) || allowedKeys.some((key) => !(key in task))) return false;
    return typeof task.id === "string" && task.id.length > 0
        && typeof task.name === "string" && task.name.trim().length > 0
        && typeof task.description === "string"
        && PRIORITIES.has(task.priority)
        && isValidDateTime(task.start)
        && isValidDateTime(task.end)
        && new Date(task.end).getTime() > new Date(task.start).getTime();
}

export function isValidTaskList(value) {
    if (!Array.isArray(value) || !value.every(isValidTask)) return false;
    return new Set(value.map((task) => task.id)).size === value.length;
}

export function makeTask(fields, id = createId()) {
    return {
        id,
        name: fields.name.trim(),
        description: fields.description.trim(),
        priority: fields.priority,
        start: fields.start,
        end: fields.end,
    };
}

export function createId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (globalThis.crypto?.getRandomValues) {
        const bytes = new Uint8Array(16);
        globalThis.crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function tasksForDate(tasks, dateKey) {
    return tasks.filter((task) => task.start.slice(0, 10) <= dateKey && task.end.slice(0, 10) >= dateKey);
}

export function sortTasks(tasks) {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return [...tasks].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority] || a.start.localeCompare(b.start) || a.name.localeCompare(b.name));
}

export function formatDateKey(dateKey, options = { weekday: "long", month: "long", day: "numeric", year: "numeric" }) {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Intl.DateTimeFormat(undefined, options).format(new Date(year, month - 1, day));
}

export function formatTaskTime(value) {
    const date = new Date(value);
    return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
}

export function formatTaskTimeRange(task) {
    const startDate = task.start.slice(0, 10);
    const endDate = task.end.slice(0, 10);
    if (startDate === endDate) return `${formatTaskTime(task.start)} – ${formatTaskTime(task.end)}`;
    return `${formatDateKey(startDate, { month: "short", day: "numeric" })}, ${formatTaskTime(task.start)} – ${formatDateKey(endDate, { month: "short", day: "numeric" })}, ${formatTaskTime(task.end)}`;
}

export function formatTaskTimeForDate(task, dateKey) {
    const startDate = task.start.slice(0, 10);
    const endDate = task.end.slice(0, 10);
    if (startDate === endDate) return `${formatTaskTime(task.start)}–${formatTaskTime(task.end)}`;
    if (dateKey === startDate) return `Starts ${formatTaskTime(task.start)}`;
    if (dateKey === endDate) return `Ends ${formatTaskTime(task.end)}`;
    return "Continues";
}
