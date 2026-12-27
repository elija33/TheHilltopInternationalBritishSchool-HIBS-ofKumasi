import React, { useEffect, useState } from "react";
import { currentTerm, students } from "../AdminPortal/mockData";
import { schoolSettings } from "../AdminPortal/settingsStore";
import { getCurrentStudent } from "./useCurrentStudent";
import { getStudentRecord, subscribeToStudentRecords } from "./studentRecords";
import { computeTermMark } from "./gradeUtils";

// A classmate's average across their own published subjects, used to rank
// the current student against active classmates with at least one
// published mark — there's no "close out a term" feature anywhere in this
// app, so this is computed live from the current term's real data rather
// than a stored historical snapshot.
const classmateAverage = (studentName) => {
  const record = getStudentRecord(studentName);
  const marks = record.subjects
    .filter((s) => s.published)
    .map((s) => computeTermMark(s.assessments))
    .filter((m) => m !== null);
  if (marks.length === 0) return null;
  return marks.reduce((a, b) => a + b, 0) / marks.length;
};

const statusBadge = (status) => {
  const map = {
    SCORED: "status-scored",
    ABSENT: "status-absent",
    NOT_ASSESSED: "status-not_assessed",
  };
  const label = {
    SCORED: "Scored",
    ABSENT: "Absent",
    NOT_ASSESSED: "Not assessed",
  };
  return <span className={`portal-badge ${map[status]}`}>{label[status]}</span>;
};

const SubjectCard = ({ subject }) => {
  if (!subject.published) {
    return (
      <div className="portal-card">
        <div className="portal-subject-header">
          <h3>{subject.name}</h3>
        </div>
        <p style={{ color: "var(--muted)", margin: "0 0 0.5rem" }}>{subject.teacher}</p>
        <p className="portal-notice">
          Results for this term have not been published yet.
          {subject.publishExpected && ` Expected around ${subject.publishExpected}.`}
        </p>
      </div>
    );
  }

  const hasNotAssessed = subject.assessments.some((a) => a.status === "NOT_ASSESSED");
  const hasAbsent = subject.assessments.some((a) => a.status === "ABSENT");
  const showClassColumn = subject.assessments.some(
    (a) => a.classLabel && a.classLabel !== subject.assessments[0].classLabel,
  );

  return (
    <div className="portal-card">
      <div className="portal-subject-header">
        <h3>{subject.name}</h3>
        <span className="portal-term-mark">{computeTermMark(subject.assessments)}%</span>
      </div>
      <p style={{ color: "var(--muted)", margin: "0 0 0.75rem" }}>{subject.teacher}</p>

      {subject.crossClassNote && <p className="portal-notice">{subject.crossClassNote}</p>}

      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Assessment</th>
              {showClassColumn && <th>Class</th>}
              <th>Mark</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {subject.assessments.map((a) => (
              <tr key={a.name}>
                <td>{a.name}</td>
                {showClassColumn && <td>{a.classLabel}</td>}
                <td>
                  {a.status === "SCORED" ? `${a.value}/${a.max}` : "—"}
                  {a.corrected && (
                    <span className="portal-correction-note">
                      Updated on {a.correctedDate}
                    </span>
                  )}
                  {a.note && <span className="portal-correction-note">{a.note}</span>}
                </td>
                <td>{statusBadge(a.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(hasNotAssessed || hasAbsent) && (
        <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "0.75rem" }}>
          {hasNotAssessed &&
            "Your term mark is calculated only from the assessments you took. "}
          {hasAbsent && "An unexcused absence from an assessment counts as zero."}
        </p>
      )}
    </div>
  );
};

const Grades = () => {
  const student = getCurrentStudent();
  const record = getStudentRecord(student.name);
  const [showRanking, setShowRanking] = useState(schoolSettings.classRankingsEnabled);
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToStudentRecords(() => forceRender((n) => n + 1)), []);

  const classmates = students.filter((s) => s.class === student.class && s.status === "active");
  const ranked = classmates
    .map((s) => ({ name: s.name, avg: classmateAverage(s.name) }))
    .filter((c) => c.avg !== null)
    .sort((a, b) => b.avg - a.avg);
  const rank = ranked.findIndex((c) => c.name === student.name) + 1;

  return (
    <div>
      <div className="portal-toolbar">
        <div>
          <label>Term</label>
          <p className="readonly-value" style={{ margin: 0 }}>
            {currentTerm.label}
          </p>
        </div>

        <label className="portal-toggle">
          <input
            type="checkbox"
            checked={showRanking}
            onChange={(e) => setShowRanking(e.target.checked)}
          />
          Show class position (school setting, off by default)
        </label>
      </div>

      {showRanking && (
        <div className="portal-card">
          <h2>Class position</h2>
          {rank > 0 ? (
            <p style={{ margin: 0 }}>
              {rank} of {ranked.length}
            </p>
          ) : (
            <p className="portal-empty">
              Not enough published marks yet to calculate your class position.
            </p>
          )}
        </div>
      )}

      {record.subjects.length === 0 ? (
        <div className="portal-card">
          <p className="portal-empty">
            No grades have been published for {currentTerm.label} yet.
          </p>
        </div>
      ) : (
        record.subjects.map((s) => <SubjectCard key={s.id} subject={s} />)
      )}
    </div>
  );
};

export default Grades;
