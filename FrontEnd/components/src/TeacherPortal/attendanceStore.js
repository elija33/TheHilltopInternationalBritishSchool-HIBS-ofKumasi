// Daily attendance taken by a class teacher. localStorage-backed for the
// same cross-tab/reload reason as every other store in this app — a
// teacher takes attendance in one tab, a student reads it in another.
const STORAGE_KEY = "hibs_attendance_records";

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

export const attendanceRecords = load();

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attendanceRecords));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

// Upserts by (studentName, date) so a teacher correcting today's
// attendance after already submitting it updates the existing record
// instead of piling up a duplicate for the same day.
export const addOrUpdateAttendanceRecord = ({ studentName, class: className, date, status, recordedBy }) => {
  const existing = attendanceRecords.find((r) => r.studentName === studentName && r.date === date);
  if (existing) {
    existing.status = status;
    existing.recordedBy = recordedBy;
  } else {
    attendanceRecords.push({
      id: `att-${studentName}-${date}`,
      studentName,
      class: className,
      date,
      status,
      recordedBy,
    });
  }
  persist();
};

export const attendanceDaysForStudent = (studentName) =>
  attendanceRecords
    .filter((r) => r.studentName === studentName)
    .map((r) => ({ date: r.date, status: r.status }))
    .sort((a, b) => a.date.localeCompare(b.date));

export const subscribeToAttendanceRecords = (callback) => {
  const handler = (e) => {
    if (e.key !== STORAGE_KEY) return;
    const next = load();
    attendanceRecords.length = 0;
    attendanceRecords.push(...next);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};
