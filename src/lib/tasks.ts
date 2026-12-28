export type Priority = "low" | "medium" | "high";
export type Task = {
  id: string;
  title: string;
  description: string;
  project: string;
  priority: Priority;
  dueDate: string;
  completed: boolean;
  createdAt: string;
};

export const STORAGE_KEY = "taskflow:v1";
export const PROJECTS = ["Personal", "Work", "Learning", "Side project"] as const;

export function createTask(input: Omit<Task, "id" | "createdAt" | "completed">, now = new Date()): Task {
  return {
    ...input,
    id: createId(),
    completed: false,
    createdAt: now.toISOString(),
  };
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const task = value as Record<string, unknown>;
  return typeof task.id === "string"
    && typeof task.title === "string"
    && typeof task.description === "string"
    && typeof task.project === "string"
    && ["low", "medium", "high"].includes(String(task.priority))
    && typeof task.dueDate === "string"
    && typeof task.completed === "boolean"
    && typeof task.createdAt === "string";
}

export function loadTasks(storage: Pick<Storage, "getItem">): Task[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isTask);
  } catch {
    return [];
  }
}

export function saveTasks(storage: Pick<Storage, "setItem">, tasks: Task[]): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

export function exportCalendar(tasks: Task[]): string {
  const events = tasks.filter((task) => !task.completed && task.dueDate).map((task) => {
    const date = task.dueDate.replaceAll("-", "");
    const safeTitle = task.title.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
    const safeDescription = task.description.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
    return [
      "BEGIN:VEVENT",
      `UID:${task.id}@taskflow.local`,
      `DTSTAMP:${new Date(task.createdAt).toISOString().replace(/[-:]/g, "").replace(/\\.\d{3}/, "")}`,
      `DTSTART;VALUE=DATE:${date}`,
      `SUMMARY:${safeTitle}`,
      `DESCRIPTION:${safeDescription}`,
      `CATEGORIES:${task.project}`,
      "END:VEVENT",
    ].join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TaskFlow//Focus Planner//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n");
}

export function getGreeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}