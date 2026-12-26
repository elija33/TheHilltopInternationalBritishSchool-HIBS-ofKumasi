// Teacher Management module (spec v0.2). Roles are derived from
// assignments, not a stored field — classTeacherOf and subjectAssignments
// are the source of truth, same as section 2 of the spec describes.
import { students } from "./mockData";
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet, apiPost, apiPatch } from "../apiClient.js";

export const CLASS_LIST = ["JHS 1A", "JHS 2A", "JHS 2B", "Primary 5"];
export const SUBJECT_LIST = [
  "Mathematics",
  "English Language",
  "Integrated Science",
  "Social Studies",
  "French",
];

// Backend-backed (see /BackEnd's teacher/teacher_audit_log tables) so a
// teacher created via the Add Teacher wizard — or approved from a Sub Admin
// request — is visible from any device/browser, not just the one that
// created it (e.g. the Accountant Portal's read-only Teachers table).
const store = createRemoteListStore(() => apiGet("/api/teachers/all"));
const auditStore = createRemoteListStore(() => apiGet("/api/teachers/audit-log"));

export const teacherRecords = store.items;
export const teacherAuditLog = auditStore.items;

export const subscribeToTeachers = (callback) => {
  const unsubRecords = store.subscribe(callback);
  const unsubAudit = auditStore.subscribe(callback);
  return () => {
    unsubRecords();
    unsubAudit();
  };
};

export const addTeacher = async (teacher) => {
  const created = await apiPost("/api/teachers", teacher);
  await store.hydrate();
  return created;
};

export const updateTeacher = async (id, patch) => {
  await apiPatch(`/api/teachers/${id}`, patch);
  await store.hydrate();
};

export const addTeacherAuditLogEntry = async (entry) => {
  await apiPost("/api/teachers/audit-log", entry);
  await auditStore.hydrate();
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
