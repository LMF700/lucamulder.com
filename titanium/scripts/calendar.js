import { formatTaskTimeForDate, sortTasks, tasksForDate } from "./tasks.js";

export function formatMonthTitle(date) {
    return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(date);
}

export function renderCalendar(root, month, selectedDate, tasks, handlers) {
    root.replaceChildren();
    const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
    const startDate = new Date(month.getFullYear(), month.getMonth(), 1 - mondayOffset);
    const todayKey = toDateKey(new Date());

    for (let index = 0; index < cellCount; index += 1) {
        const date = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + index);
        const dateKey = toDateKey(date);
        const inMonth = date.getMonth() === month.getMonth();
        const cell = document.createElement("div");
        cell.className = "calendar-day";
        if (!inMonth) cell.classList.add("outside-month");
        if (dateKey === selectedDate) cell.classList.add("selected-day");
        cell.setAttribute("aria-label", new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(date));

        const dayButton = document.createElement("button");
        dayButton.className = "day-number";
        dayButton.type = "button";
        dayButton.textContent = String(date.getDate());
        dayButton.setAttribute("aria-label", `Select ${new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(date)}`);
        dayButton.setAttribute("aria-pressed", String(dateKey === selectedDate));
        if (dateKey === todayKey) {
            dayButton.classList.add("today");
            dayButton.setAttribute("aria-current", "date");
        }
        dayButton.addEventListener("click", () => handlers.onSelectDate(dateKey));
        cell.append(dayButton);

        const dayTasks = sortTasks(tasksForDate(tasks, dateKey));
        const events = document.createElement("div");
        events.className = "day-events";
        for (const task of dayTasks.slice(0, 3)) {
            const eventButton = document.createElement("button");
            eventButton.type = "button";
            eventButton.className = `calendar-task ${task.priority}`;
            eventButton.setAttribute("aria-label", `${task.name}. ${task.priority} priority. ${formatTaskTimeForDate(task, dateKey)}. Edit task.`);

            const name = document.createElement("span");
            name.className = "calendar-task-name";
            name.textContent = task.name;
            const time = document.createElement("span");
            time.className = "calendar-task-time";
            time.textContent = formatTaskTimeForDate(task, dateKey);
            eventButton.append(name, time);
            eventButton.addEventListener("click", () => handlers.onOpenTask(task.id));
            events.append(eventButton);
        }
        if (dayTasks.length > 3) {
            const more = document.createElement("button");
            more.type = "button";
            more.className = "more-tasks";
            more.textContent = `+${dayTasks.length - 3} more`;
            more.setAttribute("aria-label", `Show ${dayTasks.length - 3} more tasks on ${new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(date)}`);
            more.addEventListener("click", () => handlers.onSelectDate(dateKey));
            events.append(more);
        }
        cell.append(events);
        root.append(cell);
    }
}

export function toDateKey(date) {
    const pad = (part) => String(part).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
