import React, { useEffect, useState } from "react";
import { currentTerm } from "../AdminPortal/mockData";
import { getCurrentStudent } from "./useCurrentStudent";
import { attendanceDaysForStudent, subscribeToAttendanceRecords } from "../TeacherPortal/attendanceStore";
import { computeAttendance } from "./attendanceUtils";

const STATUS_LABEL = {
  PRESENT: "Present",
  ABSENT: "Absent",
  LATE: "Late",
  EXCUSED: "Excused",
  HALF_DAY: "Half-day",
};

const Attendance = () => {
  const student = getCurrentStudent();
  const attendanceDays = attendanceDaysForStudent(student.name);
  const summary = computeAttendance(attendanceDays);
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToAttendanceRecords(() => forceRender((n) => n + 1)), []);

  return (
    <div>
      <div className="portal-card">
        <h2>{currentTerm.label} summary</h2>
        <div className="portal-grid">
          <div className="portal-stat">
            <p className="label">Attendance rate</p>
            <p className="value">
              {summary.percentage === null ? "—" : `${summary.percentage}%`}
            </p>
          </div>
          <div className="portal-stat">
            <p className="label">Present</p>
            <p className="value" style={{ fontSize: "1.4rem" }}>
              {summary.present}
            </p>
          </div>
          <div className="portal-stat">
            <p className="label">Absent</p>
            <p className="value" style={{ fontSize: "1.4rem" }}>
              {summary.absent}
            </p>
          </div>
          <div className="portal-stat">
            <p className="label">Late</p>
            <p className="value" style={{ fontSize: "1.4rem" }}>
              {summary.late}
            </p>
          </div>
          <div className="portal-stat">
            <p className="label">Half-day</p>
            <p className="value" style={{ fontSize: "1.4rem" }}>
              {summary.halfDay}
            </p>
          </div>
          <div className="portal-stat">
            <p className="label">Excused</p>
            <p className="value" style={{ fontSize: "1.4rem" }}>
              {summary.excused}
            </p>
          </div>
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "1rem" }}>
          Excused absences do not count against your percentage. Late and half-day
          count as present (half-day counts as half a day present).
          {summary.notRecorded > 0 &&
            ` ${summary.notRecorded} day(s) have no attendance recorded yet and are not counted.`}
        </p>
      </div>

      <div className="portal-card">
        <h2>Daily record</h2>
        {attendanceDays.length === 0 ? (
          <p className="portal-empty">No attendance has been recorded for you yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceDays.map((d) => (
                  <tr key={d.date}>
                    <td>{d.date}</td>
                    <td>
                      <span className={`portal-badge status-${d.status.toLowerCase()}`}>
                        {STATUS_LABEL[d.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
