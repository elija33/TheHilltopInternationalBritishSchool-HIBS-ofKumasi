// Daily attendance taken by a class teacher. Backend-backed (see
// /BackEnd's attendance_entry table) so a teacher takes attendance in one
// tab/device and a student reads it from another.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/attendance-records"));

export const attendanceRecords = store.items;

// Upserts by (studentName, date) — the backend does the same upsert
// server-side, so a teacher correcting today's attendance after already
// submitting it updates the existing record instead of piling up a
// duplicate for the same day.
export const addOrUpdateAttendanceRecord = async ({ studentName, class: className, date, status, recordedBy }) => {
  const saved = await apiPost("/api/attendance-records", { studentName, class: className, date, status, recordedBy });
  await store.hydrate();
  return saved;
};

export const attendanceDaysForStudent = (studentName) =>
  attendanceRecords
    .filter((r) => r.studentName === studentName)
    .map((r) => ({ date: r.date, status: r.status }))
    .sort((a, b) => a.date.localeCompare(b.date));

export const subscribeToAttendanceRecords = (callback) => store.subscribe(callback);
