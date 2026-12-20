import { formatMonthTitle, renderCalendar, toDateKey } from "./calendar.js";
import { applyPriorityColors, defaultSettings, loadSettings, saveSettings, withPriorityColor } from "./settings.js";
import { isValidTask, isValidTaskList, makeTask, sortTasks, tasksForDate, formatDateKey, formatTaskTimeRange, createId } from "./tasks.js";
import { TASKS_STORAGE_KEY, readStoredValue, writeStoredValue } from "./storage.js";

const taskDialog = document.querySelector("#task-dialog");
const settingsDialog = document.querySelector("#settings-dialog");
const taskForm = document.querySelector("#task-form");
const taskFormError = document.querySelector("#task-form-error");
const taskNameInput = document.querySelector("#task-name");
const storageNotice = document.querySelector("#storage-notice");
const calendarGrid = document.querySelector("#calendar-grid");
const monthTitle = document.querySelector("#month-title");
const selectedDateTitle = document.querySelector("#selected-date-title");
const dayTaskList = document.querySelector("#day-task-list");
const newTaskButton = document.querySelector("#new-task-button");
const addDayTaskButton = document.querySelector("#add-day-task");
const deleteTaskButton = document.querySelector("#delete-task-button");
const colorSettings = document.querySelector("#color-settings");

const taskLoad = readStoredValue(TASKS_STORAGE_KEY, [], isValidTaskList);
const settingsLoad = loadSettings();
let tasks = taskLoad.value;
let settings = settingsLoad.value || defaultSettings();
let taskStoreBlocked = Boolean(taskLoad.error);
let settingsStoreBlocked = Boolean(settingsLoad.error);
let taskSaveError = "";
let settingsSaveError = "";
let editingTaskId = null;
let selectedDate = toDateKey(new Date());
let displayedMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

applyPriorityColors(settings);
syncStorageNotice();
syncStorageControls();
render();

document.querySelector("#previous-month").addEventListener("click", () => moveMonth(-1));
document.querySelector("#next-month").addEventListener("click", () => moveMonth(1));
document.querySelector("#today-button").addEventListener("click", () => {
    const today = new Date();
    selectedDate = toDateKey(today);
    displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    render();
});
document.querySelector("#calendar-nav-button").addEventListener("click", () => {
    const calendarSection = document.querySelector(".calendar-section");
    calendarSection.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    calendarSection.focus({ preventScroll: true });
});

newTaskButton.addEventListener("click", () => openTaskDialog());
addDayTaskButton.addEventListener("click", () => openTaskDialog());
document.querySelector("#settings-button").addEventListener("click", () => settingsDialog.showModal());

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => document.getElementById(button.dataset.closeDialog).close());
});

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (taskStoreBlocked) return;

    const fields = Object.fromEntries(new FormData(taskForm));
    const nextTask = makeTask(fields, editingTaskId || createId());
    if (!isValidTask(nextTask)) {
        if (!nextTask.name.trim()) {
            showTaskError("Enter a task name.");
            taskNameInput.focus();
        } else if (new Date(nextTask.end).getTime() <= new Date(nextTask.start).getTime()) {
            showTaskError("The end date and time must be later than the start.");
            document.querySelector("#task-end").focus();
        } else {
            showTaskError("Check the task details and try again.");
        }
        return;
    }

    let updatedTasks;
    if (editingTaskId) {
        if (!tasks.some((task) => task.id === editingTaskId)) {
            showTaskError("This task is no longer available. Close the editor and refresh the page.");
            return;
        }
        updatedTasks = tasks.map((task) => task.id === editingTaskId ? nextTask : task);
    } else {
        updatedTasks = [...tasks, nextTask];
    }

    selectedDate = nextTask.start.slice(0, 10);
    displayedMonth = monthForDate(selectedDate);
    commitTasks(updatedTasks);
    taskDialog.close();
    render();
});

deleteTaskButton.addEventListener("click", () => {
    if (taskStoreBlocked || !editingTaskId) return;
    const task = tasks.find((item) => item.id === editingTaskId);
    if (!task || !window.confirm(`Delete “${task.name}”?`)) return;
    commitTasks(tasks.filter((item) => item.id !== editingTaskId));
    taskDialog.close();
    render();
});

colorSettings.querySelectorAll("input[type=color]").forEach((input) => {
    input.addEventListener("input", () => {
        if (settingsStoreBlocked) return;
        settings = withPriorityColor(settings, input.dataset.priority, input.value);
        applyPriorityColors(settings);
        const result = saveSettings(settings);
        settingsSaveError = result.ok ? "" : result.error;
        syncStorageNotice();
    });
});

function render() {
    monthTitle.textContent = formatMonthTitle(displayedMonth);
    renderCalendar(calendarGrid, displayedMonth, selectedDate, tasks, {
        onSelectDate: selectDate,
        onOpenTask: openCalendarTask,
    });
    renderSelectedDay();
}

function renderSelectedDay() {
    selectedDateTitle.textContent = formatDateKey(selectedDate, { weekday: "short", month: "long", day: "numeric" });
    dayTaskList.replaceChildren();
    const selectedTasks = sortTasks(tasksForDate(tasks, selectedDate));
    if (selectedTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-day";
        const title = document.createElement("strong");
        title.textContent = "Nothing planned yet";
        const message = document.createElement("span");
        message.textContent = "Add a task to give this day a plan.";
        empty.append(title, message);
        dayTaskList.append(empty);
        return;
    }

    for (const task of selectedTasks) {
        const card = document.createElement("article");
        card.className = `day-task-card ${task.priority}`;
        const top = document.createElement("div");
        top.className = "day-task-top";
        const title = document.createElement("h3");
        title.className = "day-task-name";
        title.textContent = task.name;
        const priority = document.createElement("span");
        priority.className = "priority-label";
        const dot = document.createElement("span");
        dot.className = `priority-dot ${task.priority}`;
        priority.append(dot, document.createTextNode(task.priority));
        top.append(title, priority);

        const time = document.createElement("p");
        time.className = "day-task-time";
        time.textContent = formatTaskTimeRange(task);
        card.append(top, time);

        if (task.start.slice(0, 10) !== task.end.slice(0, 10)) {
            const span = document.createElement("p");
            span.className = "day-task-date";
            span.textContent = `${formatDateKey(task.start.slice(0, 10), { month: "short", day: "numeric" })} through ${formatDateKey(task.end.slice(0, 10), { month: "short", day: "numeric" })}`;
            card.append(span);
        }
        if (task.description) {
            const description = document.createElement("p");
            description.className = "day-task-description";
            description.textContent = task.description;
            card.append(description);
        }
        if (!taskStoreBlocked) {
            const edit = document.createElement("button");
            edit.className = "day-task-edit";
            edit.type = "button";
            edit.textContent = "Edit task";
            edit.addEventListener("click", () => openTaskDialog(task));
            card.append(edit);
        }
        dayTaskList.append(card);
    }
}

function selectDate(dateKey) {
    selectedDate = dateKey;
    displayedMonth = monthForDate(dateKey);
    render();
}

function moveMonth(offset) {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + offset, 1);
    selectedDate = toDateKey(displayedMonth);
    render();
}

function monthForDate(dateKey) {
    const [year, month] = dateKey.split("-").map(Number);
    return new Date(year, month - 1, 1);
}

function openCalendarTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    selectedDate = task.start.slice(0, 10);
    displayedMonth = monthForDate(selectedDate);
    render();
    if (!taskStoreBlocked) openTaskDialog(task);
}

function openTaskDialog(task = null) {
    if (taskStoreBlocked) return;
    editingTaskId = task?.id || null;
    taskForm.reset();
    taskFormError.hidden = true;
    taskFormError.textContent = "";
    document.querySelector("#task-dialog-title").textContent = task ? "Edit task" : "New task";
    document.querySelector("#save-task-button").textContent = task ? "Save changes" : "Save task";
    deleteTaskButton.hidden = !task;

    if (task) {
        taskForm.elements.name.value = task.name;
        taskForm.elements.description.value = task.description;
        taskForm.elements.priority.value = task.priority;
        taskForm.elements.start.value = task.start;
        taskForm.elements.end.value = task.end;
    } else {
        taskForm.elements.name.value = "";
        taskForm.elements.description.value = "";
        taskForm.elements.priority.value = "medium";
        taskForm.elements.start.value = `${selectedDate}T09:00`;
        taskForm.elements.end.value = `${selectedDate}T10:00`;
    }
    taskDialog.showModal();
    taskNameInput.focus();
}

function showTaskError(message) {
    taskFormError.textContent = message;
    taskFormError.hidden = false;
}

function commitTasks(updatedTasks) {
    if (!isValidTaskList(updatedTasks)) {
        taskSaveError = "The task change did not pass validation and was not saved.";
        syncStorageNotice();
        return false;
    }
    const result = writeStoredValue(TASKS_STORAGE_KEY, updatedTasks);
    tasks = updatedTasks;
    taskSaveError = result.ok ? "" : result.error;
    syncStorageNotice();
    return result.ok;
}

function syncStorageControls() {
    newTaskButton.disabled = taskStoreBlocked;
    addDayTaskButton.disabled = taskStoreBlocked;
    newTaskButton.title = taskStoreBlocked ? "Task changes are disabled while saved task data is unreadable." : "Create a task";
    addDayTaskButton.title = newTaskButton.title;
    colorSettings.disabled = settingsStoreBlocked;
    colorSettings.querySelectorAll("input").forEach((input) => { input.disabled = settingsStoreBlocked; });
    for (const [priority, color] of Object.entries(settings.priorityColors)) {
        const input = colorSettings.querySelector(`[data-priority="${priority}"]`);
        if (input) input.value = color;
    }
    const settingsIntro = document.querySelector(".settings-intro");
    settingsIntro.textContent = settingsStoreBlocked
        ? "Saved settings could not be read, so Titanium has left them untouched and disabled color changes."
        : "Choose the colors used to mark task priorities in your calendar.";
}

function syncStorageNotice() {
    const messages = [];
    if (taskStoreBlocked) messages.push(`Tasks: ${taskLoad.error} Titanium left this data untouched; task changes are disabled.`);
    else if (taskSaveError) messages.push(`Tasks: ${taskSaveError}`);
    if (settingsStoreBlocked) messages.push(`Settings: ${settingsLoad.error} Titanium left these preferences untouched; color changes are disabled.`);
    else if (settingsSaveError) messages.push(`Settings: ${settingsSaveError}`);

    storageNotice.replaceChildren();
    for (const message of messages) {
        const paragraph = document.createElement("p");
        paragraph.textContent = message;
        storageNotice.append(paragraph);
    }
    storageNotice.hidden = messages.length === 0;
}
