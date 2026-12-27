import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tuitionRecords, subscribeToTuitionRecords } from "./tuitionStore";
import { students, subscribeToStudents } from "../AdminPortal/mockData";
import { teacherRecords, fullName, subscribeToTeachers } from "../AdminPortal/teacherData";
import { administrativeStaff, subscribeToAdministrativeStaff } from "../AdminPortal/administrativeStaffDirectory";
import { fetchSalaryPaymentsForMonth } from "./salaryPaymentsStore";
import { fetchStaffSalaryPaymentsForMonth } from "./staffSalaryPaymentsStore";

const formatMoney = (n) => `₵${Number(n).toLocaleString()}`;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;

const SECTIONS = [
  { key: "tuition", label: "Recent tuition postings" },
  { key: "payroll", label: "Teachers payroll" },
  { key: "staffPayroll", label: "Staff payroll" },
];

const Home = () => {
  const navigate = useNavigate();
  const [, forceRender] = useState(0);
  const [payments, setPayments] = useState([]);
  const [loadingPayroll, setLoadingPayroll] = useState(true);
  const [staffPayments, setStaffPayments] = useState([]);
  const [loadingStaffPayroll, setLoadingStaffPayroll] = useState(true);
  const [activeSection, setActiveSection] = useState("tuition");

  useEffect(() => subscribeToTuitionRecords(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToTeachers(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToAdministrativeStaff(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToStudents(() => forceRender((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    fetchSalaryPaymentsForMonth(CURRENT_YEAR, CURRENT_MONTH)
      .then((rows) => !cancelled && setPayments(rows))
      .catch(() => !cancelled && setPayments([]))
      .finally(() => !cancelled && setLoadingPayroll(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchStaffSalaryPaymentsForMonth(CURRENT_YEAR, CURRENT_MONTH)
      .then((rows) => !cancelled && setStaffPayments(rows))
      .catch(() => !cancelled && setStaffPayments([]))
      .finally(() => !cancelled && setLoadingStaffPayroll(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const totalBilled = tuitionRecords.reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const studentsBilled = new Set(tuitionRecords.map((r) => r.studentName)).size;

  const studentIdFor = (studentName) =>
    students.find((s) => s.name === studentName)?.id || "—";

  const activeTeachers = teacherRecords.filter((t) => t.status !== "INACTIVE");
  const paymentFor = (teacherId) => payments.find((p) => p.teacherId === teacherId);
  const staffPaymentFor = (staffId) => staffPayments.find((p) => p.staffId === staffId);

  return (
    <div>
      <div className="portal-grid">
        <div className="portal-stat">
          <p className="label">Tuition postings</p>
          <p className="value">{tuitionRecords.length}</p>
        </div>
        <div className="portal-stat">
          <p className="label">Students billed</p>
          <p className="value">{studentsBilled}</p>
        </div>
        <div className="portal-stat">
          <p className="label">Total billed</p>
          <p className="value" style={{ fontSize: "1.2rem" }}>
            {formatMoney(totalBilled)}
          </p>
        </div>
      </div>

      <div className="portal-tabs" style={{ display: "flex" }}>
        {SECTIONS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveSection(key)}
            className={activeSection === key ? "active" : ""}
            style={{ background: "none", border: "none", cursor: "pointer", font: "inherit" }}
          >
            {label}
          </button>
        ))}
      </div>

      {activeSection === "tuition" && (
      <div className="admin-section-card">
        <div className="portal-subject-header">
          <h2>Recent tuition postings</h2>
          <button className="portal-link-btn" onClick={() => navigate("../tuition")}>
            Post tuition
          </button>
        </div>
        {tuitionRecords.length === 0 ? (
          <p className="portal-empty">No tuition has been posted yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Term</th>
                  <th>Amount</th>
                  <th>Due date</th>
                  <th>Posted</th>
                </tr>
              </thead>
              <tbody>
                {tuitionRecords.slice(0, 8).map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: "monospace" }}>{studentIdFor(r.studentName)}</td>
                    <td>{r.studentName}</td>
                    <td>{r.studentClass}</td>
                    <td>{r.term}</td>
                    <td>{formatMoney(r.amount)}</td>
                    <td>{r.dueDate || "—"}</td>
                    <td>{r.postedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      {activeSection === "payroll" && (
      <div className="admin-section-card">
        <div className="portal-subject-header">
          <h2>
            Teachers payroll — {MONTH_NAMES[CURRENT_MONTH - 1]} {CURRENT_YEAR}
          </h2>
          <button className="portal-link-btn" onClick={() => navigate("../teachers")}>
            Go to Teachers
          </button>
        </div>
        {activeTeachers.length === 0 ? (
          <p className="portal-empty">No teacher accounts yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Teacher</th>
                  <th>Base salary</th>
                  <th>Net pay</th>
                  <th>Payment received number</th>
                  <th>Payment date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {activeTeachers.map((t) => {
                  const payment = paymentFor(t.id);
                  return (
                    <tr key={t.id}>
                      <td>{fullName(t)}</td>
                      <td>
                        {t.baseSalary != null
                          ? formatMoney(t.baseSalary)
                          : payment
                            ? formatMoney(payment.baseSalary)
                            : "Not set"}
                      </td>
                      <td>{payment ? formatMoney(payment.netPay) : "—"}</td>
                      <td>{payment?.paymentReceivedNumber || "—"}</td>
                      <td>{payment?.paymentDate || "—"}</td>
                      <td>
                        {loadingPayroll ? (
                          "…"
                        ) : (
                          <span className={`portal-badge ${payment ? "status-present" : "status-late"}`}>
                            {payment ? "Paid" : "Not paid"}
                          </span>
                        )}
                      </td>
                      <td>
                        <button
                          className="portal-link-btn"
                          onClick={() =>
                            navigate(`../teachers/${t.id}?year=${CURRENT_YEAR}&month=${CURRENT_MONTH}`)
                          }
                        >
                          {payment ? "View / edit" : "Record payment"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      {activeSection === "staffPayroll" && (
      <div className="admin-section-card">
        <div className="portal-subject-header">
          <h2>
            Staff payroll — {MONTH_NAMES[CURRENT_MONTH - 1]} {CURRENT_YEAR}
          </h2>
          <button className="portal-link-btn" onClick={() => navigate("../staff")}>
            Go to Staff
          </button>
        </div>
        {administrativeStaff.length === 0 ? (
          <p className="portal-empty">No administrative staff on file yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Staff member</th>
                  <th>Base salary</th>
                  <th>Net pay</th>
                  <th>Payment received number</th>
                  <th>Payment date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {administrativeStaff.map((s) => {
                  const payment = staffPaymentFor(s.id);
                  return (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>
                        {s.baseSalary != null
                          ? formatMoney(s.baseSalary)
                          : payment
                            ? formatMoney(payment.baseSalary)
                            : "Not set"}
                      </td>
                      <td>{payment ? formatMoney(payment.netPay) : "—"}</td>
                      <td>{payment?.paymentReceivedNumber || "—"}</td>
                      <td>{payment?.paymentDate || "—"}</td>
                      <td>
                        {loadingStaffPayroll ? (
                          "…"
                        ) : (
                          <span className={`portal-badge ${payment ? "status-present" : "status-late"}`}>
                            {payment ? "Paid" : "Not paid"}
                          </span>
                        )}
                      </td>
                      <td>
                        <button
                          className="portal-link-btn"
                          onClick={() =>
                            navigate(`../staff/${s.id}?year=${CURRENT_YEAR}&month=${CURRENT_MONTH}`)
                          }
                        >
                          {payment ? "View / edit" : "Record payment"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
    </div>
  );
};

export default Home;
