// One academic record per real student (subjects + syllabus), keyed by
// name — the same identifier gradeSubmissions.js/syllabusSubmissions.js
// already use to match a submission to a student. Backend-backed (see
// /BackEnd's student_record table); the merge logic that used to run here
// now runs server-side (BackEnd/src/studentRecordMerge.js), triggered by
// the approve routes on grade/syllabus submissions and grade corrections.
import { createRemoteListStore } from "../remoteListStore.js";
import { apiGet } from "../apiClient.js";

const store = createRemoteListStore(() => apiGet("/api/student-records"));

export const studentRecords = store.items;

// Synchronous by design — every reader of this (StudentPortal/Grades.jsx,
// Syllabus.jsx, Home.jsx) expects a plain find, not a loading state. The
// list is kept hydrated in the background by the store above; a student
// with nothing posted yet gets a consistent empty shape instead of
// undefined, matching the old localStorage behavior — except this stub is
// never persisted, since nothing downstream needs it to still exist later.
export const getStudentRecord = (studentName) =>
  studentRecords.find((r) => r.studentName === studentName) || {
    studentName,
    subjects: [],
    syllabus: [],
  };

export const subscribeToStudentRecords = (callback) => store.subscribe(callback);
