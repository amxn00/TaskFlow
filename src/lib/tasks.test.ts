import { describe, expect, it } from "vitest";
import { exportCalendar, isTask, loadTasks, saveTasks, STORAGE_KEY, type Task } from "./tasks";

const sample: Task = {
  id: "a1", title: "Ship the feature", description: "Finish, test, ship",
  project: "Work", priority: "high", dueDate: "2026-12-30",
  completed: false, createdAt: "2026-12-28T08:00:00.000Z",
};

describe("TaskFlow persistence", () => {
  it("loads valid tasks and ignores malformed records", () => {
    const storage = { getItem: () => JSON.stringify([sample, { title: "bad" }, null]) };
    expect(loadTasks(storage)).toEqual([sample]);
  });
  it("returns an empty list for malformed or unavailable storage", () => {
    expect(loadTasks({ getItem: () => "{" })).toEqual([]);
    expect(loadTasks({ getItem: () => { throw new Error("blocked"); } })).toEqual([]);
  });
  it("saves tasks under a versioned key", () => {
    let key = "";
    let value = "";
    expect(saveTasks({ setItem: (k, v) => { key = k; value = v; } }, [sample])).toBe(true);
    expect(key).toBe(STORAGE_KEY);
    expect(JSON.parse(value)).toEqual([sample]);
  });
  it("reports storage quota failures", () => {
    expect(saveTasks({ setItem: () => { throw new Error("quota"); } }, [sample])).toBe(false);
  });
});

describe("TaskFlow calendar export", () => {
  it("exports only open tasks with due dates and escapes calendar text", () => {
    const done = { ...sample, id: "a2", completed: true };
    const noDate = { ...sample, id: "a3", dueDate: "" };
    const calendar = exportCalendar([sample, done, noDate]);
    expect(calendar).toContain("BEGIN:VCALENDAR");
    expect(calendar).toContain("SUMMARY:Ship the feature");
    expect(calendar).toContain("DESCRIPTION:Finish\\, test\\, ship");
    expect(calendar).not.toContain("UID:a2@");
    expect(calendar).not.toContain("UID:a3@");
    expect(calendar).toContain("DTSTART;VALUE=DATE:20261230");
  });
});

describe("TaskFlow validation", () => {
  it("accepts the complete task shape and rejects invalid priority", () => {
    expect(isTask(sample)).toBe(true);
    expect(isTask({ ...sample, priority: "urgent" })).toBe(false);
  });
});