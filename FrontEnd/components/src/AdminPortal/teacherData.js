// Mock data for the Teacher Management module (spec v0.2). Roles are derived
// from assignments, not a stored field — classTeacherOf and subjectAssignments
// are the source of truth, same as section 2 of the spec describes.
import { students } from "./mockData";

export const CLASS_LIST = ["JHS 1A", "JHS 2A", "JHS 2B", "Primary 5"];
export const SUBJECT_LIST = [
  "Mathematics",
  "English Language",
  "Integrated Science",
  "Social Studies",
  "French",
];

// localStorage-backed (same reason as students/parents/administrativeStaff)
// so a teacher created via the Add Teacher wizard — or approved from a Sub
// Admin request — survives a reload and shows up on other tabs. No seed
// data: the teacher list starts empty — every teacher comes from the
// dashboard, not a hardcoded demo staff list.
const TEACHERS_KEY = "hibs_teacher_records";
const AUDIT_LOG_KEY = "hibs_teacher_audit_log";

const loadTeachers = () => {
  try {
    const raw = localStorage.getItem(TEACHERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

const loadAuditLog = () => {
  try {
    const raw = localStorage.getItem(AUDIT_LOG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private browsing / storage disabled — fall through to an empty list.
  }
  return [];
};

export const teacherRecords = loadTeachers();
export const teacherAuditLog = loadAuditLog();

const persistTeachers = () => {
  try {
    localStorage.setItem(TEACHERS_KEY, JSON.stringify(teacherRecords));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

const persistAuditLog = () => {
  try {
    localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(teacherAuditLog));
  } catch {
    // Falls back to in-memory-only for this tab.
  }
};

export const addTeacher = (teacher) => {
  teacherRecords.push(teacher);
  persistTeachers();
};

export const updateTeacher = (id, patch) => {
  const t = teacherRecords.find((x) => x.id === id);
  if (t) Object.assign(t, patch);
  persistTeachers();
};

export const addTeacherAuditLogEntry = (entry) => {
  teacherAuditLog.push(entry);
  persistAuditLog();
};

export const subscribeToTeachers = (callback) => {
  const handler = (e) => {
    if (e.key !== TEACHERS_KEY && e.key !== AUDIT_LOG_KEY) return;
    const nextTeachers = loadTeachers();
    teacherRecords.length = 0;
    teacherRecords.push(...nextTeachers);
    const nextLog = loadAuditLog();
    teacherAuditLog.length = 0;
    teacherAuditLog.push(...nextLog);
    callback();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
};

// Recomputed on every call (not a cached module-level object) so a student
// created via the Admin Portal's New Student wizard is immediately
// gradable/markable by the teacher assigned to their class.
export const rosterForClass = (className) =>
  students.filter((s) => s.class === className && s.status === "active").map((s) => s.name);

export const fullName = (t) => `${t.title} ${t.firstName} ${t.lastName}`;

export const roleBadges = (t) => {
  const badges = [];
  if (t.classTeacherOf) badges.push(`Class teacher · ${t.classTeacherOf}`);
  t.subjectAssignments.forEach((a) => {
    badges.push(`${a.subject} · ${a.classes.join(", ")}`);
  });
  return badges;
};

export const roleKind = (t) => {
  const isClassTeacher = Boolean(t.classTeacherOf);
  const isSubjectTeacher = t.subjectAssignments.length > 0;
  if (isClassTeacher && isSubjectTeacher) return "both";
  if (isClassTeacher) return "class";
  if (isSubjectTeacher) return "subject";
  return "none";
};

// Which classes already have a class teacher, and which subject+class pairs
// are already taken — used by the Add Teacher wizard to disable combinations
// already in use, per spec section 9 ("assignment uniqueness enforced").
export const assignmentAvailability = (excludeTeacherId = null) => {
  const takenClassTeacher = new Set();
  const takenSubjectClass = new Set();

  teacherRecords
    .filter((t) => t.id !== excludeTeacherId && t.status !== "INACTIVE")
    .forEach((t) => {
      if (t.classTeacherOf) takenClassTeacher.add(t.classTeacherOf);
      t.subjectAssignments.forEach((a) => {
        a.classes.forEach((c) => takenSubjectClass.add(`${a.subject}::${c}`));
      });
    });

  return {
    isClassTaken: (className) => takenClassTeacher.has(className),
    isSubjectClassTaken: (subject, className) =>
      takenSubjectClass.has(`${subject}::${className}`),
  };
};

export const nextStaffId = () => {
  const max = teacherRecords.reduce((acc, t) => {
    const n = parseInt(t.staffId.split("-").pop(), 10);
    return Number.isNaN(n) ? acc : Math.max(acc, n);
  }, 0);
  return `HIBS-T-${String(max + 1).padStart(4, "0")}`;
};

const CHARS = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
export const generateTempPassword = () => {
  let pwd = "";
  for (let i = 0; i < 11; i++) {
    pwd += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return pwd;
};
