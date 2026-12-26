import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { administrativeStaff, subscribeToAdministrativeStaff } from "../AdminPortal/administrativeStaffDirectory";
import { fetchStaffSalaryPaymentsForMonth } from "./staffSalaryPaymentsStore";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const now = new Date();

const Staff = () => {
  const navigate = useNavigate();
  const [, forceRender] = useState(0);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [paymentsByStaffId, setPaymentsByStaffId] = useState(new Map());
  const [loadingPayroll, setLoadingPayroll] = useState(false);

  useEffect(() => subscribeToAdministrativeStaff(() => forceRender((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    setLoadingPayroll(true);
    fetchStaffSalaryPaymentsForMonth(year, month)
      .then((rows) => {
        if (cancelled) return;
        setPaymentsByStaffId(new Map(rows.map((r) => [r.staffId, r])));
      })
      .catch(() => {
        if (!cancelled) setPaymentsByStaffId(new Map());
      })
      .finally(() => {
        if (!cancelled) setLoadingPayroll(false);
      });
    return () => {
      cancelled = true;
    };
  }, [year, month]);

  const openPayroll = (staffId) =>
    navigate(`/portal/accountant/staff/${staffId}?year=${year}&month=${month}`);

  return (
    <div>
      <div className="admin-section-card">
        <h2>Administrative Staff</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          Every administrative staff member currently on file, kept in sync with the Admin
          Portal — a new staff member shows up here as soon as it&rsquo;s added or approved.
          Click a staff member to record or review their payroll for the selected month.
        </p>

        <div className="portal-toolbar" style={{ marginBottom: "1rem" }}>
          <div className="portal-field" style={{ marginBottom: 0 }}>
            <label htmlFor="staff-payroll-month">Month</label>
            <select
              id="staff-payroll-month"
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
            <label htmlFor="staff-payroll-year">Year</label>
            <input
              id="staff-payroll-year"
              type="number"
              className="portal-select"
              style={{ maxWidth: 120 }}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </div>
        </div>

        {administrativeStaff.length === 0 ? (
          <p className="portal-empty">No administrative staff on file yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Position</th>
                  <th>Phone</th>
                  <th>Payment received number</th>
                  <th>
                    {MONTH_NAMES[month - 1]} {year} payroll
                  </th>
                </tr>
              </thead>
              <tbody>
                {administrativeStaff.map((s) => (
                  <tr key={s.id} onClick={() => openPayroll(s.id)} style={{ cursor: "pointer" }}>
                    <td>{s.name}</td>
                    <td>{s.positionConfirmed ? s.position || "—" : "Position not yet confirmed"}</td>
                    <td>{s.phone || "—"}</td>
                    <td>{paymentsByStaffId.get(s.id)?.paymentReceivedNumber || "—"}</td>
                    <td>
                      {loadingPayroll ? (
                        "…"
                      ) : (
                        <span
                          className={`portal-badge ${paymentsByStaffId.has(s.id) ? "status-present" : "status-late"}`}
                        >
                          {paymentsByStaffId.has(s.id) ? "Paid" : "Not paid"}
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

export default Staff;
