import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { teacherRecords, fullName, subscribeToTeachers } from "../AdminPortal/teacherData";
import { fetchSalaryPaymentsForMonth } from "./salaryPaymentsStore";

const STATUS_LABEL = {
  ACTIVE: "Active",
  ON_LEAVE: "On leave",
  INACTIVE: "Inactive",
};

const STATUS_BADGE = {
  ACTIVE: "status-present",
  ON_LEAVE: "status-late",
  INACTIVE: "status-not_recorded",
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const now = new Date();

const Teachers = () => {
  const navigate = useNavigate();
  const [, forceRender] = useState(0);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [paymentsByTeacherId, setPaymentsByTeacherId] = useState(new Map());
  const [loadingPayroll, setLoadingPayroll] = useState(false);

  useEffect(() => subscribeToTeachers(() => forceRender((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    setLoadingPayroll(true);
    fetchSalaryPaymentsForMonth(year, month)
      .then((rows) => {
        if (cancelled) return;
        setPaymentsByTeacherId(new Map(rows.map((r) => [r.teacherId, r])));
      })
      .catch(() => {
        if (!cancelled) setPaymentsByTeacherId(new Map());
      })
      .finally(() => {
        if (!cancelled) setLoadingPayroll(false);
      });
    return () => {
      cancelled = true;
    };
  }, [year, month]);

  const visibleTeachers = teacherRecords.filter((t) => t.status !== "INACTIVE");

  const openPayroll = (teacherId) =>
    navigate(`/portal/accountant/teachers/${teacherId}?year=${year}&month=${month}`);

  return (
    <div>
      <div className="admin-section-card">
        <h2>Teachers</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          Every teacher account currently on file, kept in sync with the Admin Portal — a
          new teacher account shows up here as soon as it&rsquo;s created or approved. Click a
          teacher to record or review their payroll for the selected month.
        </p>

        <div className="portal-toolbar" style={{ marginBottom: "1rem" }}>
          <div className="portal-field" style={{ marginBottom: 0 }}>
            <label htmlFor="payroll-month">Month</label>
            <select
              id="payroll-month"
              className="portal-select"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field" style={{ marginBottom: 0 }}>
            <label htmlFor="payroll-year">Year</label>
            <input
              id="payroll-year"
              type="number"
              className="portal-select"
              style={{ maxWidth: 120 }}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </div>
        </div>

        {visibleTeachers.length === 0 ? (
          <p className="portal-empty">No teacher accounts yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Payment date</th>
                  <th>Phone</th>
                  <th>Payment received number</th>
                  <th>Status</th>
                  <th>
                    {MONTH_NAMES[month - 1]} {year} payroll
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleTeachers.map((t) => (
                  <tr key={t.id} onClick={() => openPayroll(t.id)} style={{ cursor: "pointer" }}>
                    <td>{fullName(t)}</td>
                    <td>{paymentsByTeacherId.get(t.id)?.paymentDate || "—"}</td>
                    <td>{t.phone || "—"}</td>
                    <td>{paymentsByTeacherId.get(t.id)?.paymentReceivedNumber || "—"}</td>
                    <td>
                      <span className={`portal-badge ${STATUS_BADGE[t.status] || "status-present"}`}>
                        {STATUS_LABEL[t.status] || t.status}
                      </span>
                    </td>
                    <td>
                      {loadingPayroll ? (
                        "…"
                      ) : (
                        <span
                          className={`portal-badge ${paymentsByTeacherId.has(t.id) ? "status-present" : "status-late"}`}
                        >
                          {paymentsByTeacherId.has(t.id) ? "Paid" : "Not paid"}
                        </span>
                      )}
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

export default Teachers;
