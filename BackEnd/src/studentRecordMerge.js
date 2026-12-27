// Shared merge logic used internally by grade-submission approval,
// syllabus-submission approval, and grade-correction resolution — each
// publishes into the same student_record row, mirroring exactly what the
// old frontend-only studentRecords.js did (mergeAssessmentsIntoRecord /
// mergeSyllabusIntoRecord), just moved server-side so it actually
// persists across devices.
import { pool } from "./db.js";

const getOrCreateRecord = async (studentName) => {
  const { rows } = await pool.query("SELECT * FROM student_record WHERE student_name = $1", [studentName]);
  if (rows[0]) return rows[0];
  const { rows: created } = await pool.query(
    "INSERT INTO student_record (student_name) VALUES ($1) RETURNING *",
    [studentName],
  );
  return created[0];
};

export const mergeAssessmentsIntoRecord = async (studentName, subjectName, teacherName, assessments) => {
  const record = await getOrCreateRecord(studentName);
  const subjects = record.subjects;
  const existing = subjects.find((s) => s.name === subjectName);
  if (existing) {
    existing.published = true;
    assessments.forEach((a) => {
      const idx = existing.assessments.findIndex((ea) => ea.name === a.name);
      if (idx !== -1) existing.assessments[idx] = { ...a };
      else existing.assessments.push({ ...a });
    });
  } else {
    subjects.push({
      id: subjectName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: subjectName,
      teacher: teacherName,
      published: true,
      assessments: assessments.map((a) => ({ ...a })),
    });
  }
  await pool.query(
    "UPDATE student_record SET subjects = $1, updated_at = now() WHERE id = $2",
    [JSON.stringify(subjects), record.id],
  );
};

export const mergeSyllabusIntoRecord = async (studentName, entry) => {
  const record = await getOrCreateRecord(studentName);
  const syllabus = record.syllabus;
  const existing = syllabus.find((s) => s.subject === entry.subject);
  if (existing) Object.assign(existing, entry);
  else syllabus.push(entry);
  await pool.query(
    "UPDATE student_record SET syllabus = $1, updated_at = now() WHERE id = $2",
    [JSON.stringify(syllabus), record.id],
  );
};
