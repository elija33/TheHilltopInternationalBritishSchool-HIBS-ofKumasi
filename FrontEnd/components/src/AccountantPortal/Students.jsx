import React, { useEffect, useState } from "react";
import { students, parents, currentTerm, subscribeToStudents, subscribeToParents } from "../AdminPortal/mockData";
import { getCurrentAccountant } from "./useCurrentAccountant";
import { tuitionRecords, subscribeToTuitionRecords } from "./tuitionStore";
import {
  paymentRecords,
  addPaymentRecord,
  deletePaymentRecord,
  subscribeToPaymentRecords,
} from "./paymentsStore";

const formatMoney = (n) => `₵${Number(n).toLocaleString()}`;

const formatTimestamp = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

// A student can be in more than one guardian's children list (two parents
// on file), or in none at all — most of the seeded students have no parent
// record, which the table needs to show plainly rather than leave blank.
// Students created through the New Student wizard don't get a Parent Portal
// account/children-list entry — their father's/mother's name is stored
// directly on the student record instead, so fall back to that.
const guardiansFor = (student) => {
  const fromParentPortal = parents
    .filter((p) => p.children.includes(student.name))
    .map((p) => p.name);
  if (fromParentPortal.length > 0) return fromParentPortal;
  return [student.fatherName, student.motherName].filter(Boolean);
};

const Students = () => {
  const [, forceRender] = useState(0);
  const [term, setTerm] = useState(currentTerm.label);
  const [classFilter, setClassFilter] = useState("All classes");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const accountant = getCurrentAccountant();

  useEffect(() => subscribeToTuitionRecords(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToPaymentRecords(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToStudents(() => forceRender((n) => n + 1)), []);
  useEffect(() => subscribeToParents(() => forceRender((n) => n + 1)), []);

  // Recomputed on every render (not cached at module scope) so students
  // created elsewhere — e.g. the Admin Portal's New Student wizard — show up
  // here as soon as this page is navigated to, without a stale snapshot.
  const activeStudents = students.filter((s) => s.status === "active");

  // Terms are free text on the Post Tuition page, not a fixed list, so the
  // picker here is built from whatever terms actually show up in the data
  // (plus the current term, even if nothing's posted for it yet).
  const allTerms = Array.from(
    new Set([
      currentTerm.label,
      ...tuitionRecords.map((r) => r.term),
      ...paymentRecords.map((p) => p.term),
    ]),
  );

  const classes = ["All classes", ...new Set(activeStudents.map((s) => s.class))].sort((a, b) =>
    a === "All classes" ? -1 : b === "All classes" ? 1 : a.localeCompare(b),
  );

  const query = searchQuery.trim().toLowerCase();
  const visibleStudents = activeStudents.filter((s) => {
    if (classFilter !== "All classes" && s.class !== classFilter) return false;
    if (!query) return true;
    const matchesStudent = s.name.toLowerCase().includes(query);
    const matchesId = (s.id || "").toLowerCase().includes(query);
    const matchesParent = guardiansFor(s).some((g) => g.toLowerCase().includes(query));
    return matchesStudent || matchesId || matchesParent;
  });

  const rowsFor = (student) => {
    const charge = tuitionRecords.find((r) => r.studentName === student.name && r.term === term);
    const amountOfTerm = charge ? Number(charge.amount) : null;
    const payments = paymentRecords
      .filter((p) => p.studentName === student.name && p.term === term)
      .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
    const amountPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const due = amountOfTerm === null ? null : amountOfTerm - amountPaid;
    return { charge, amountOfTerm, payments, amountPaid, due };
  };

  const recordPayment = async (student) => {
    setPaymentError("");
    const amount = Number(paymentAmount);
    if (!paymentAmount || !(amount > 0)) {
      setPaymentError("Enter an amount greater than 0.");
      return;
    }
    await addPaymentRecord({
      studentName: student.name,
      term,
      amount,
      paidAt: new Date().toISOString(),
      recordedBy: accountant?.name || "Accountant",
    });
    setPaymentAmount("");
    forceRender((n) => n + 1);
  };

  return (
    <div>
      <div className="admin-section-card">
        <h2>Students</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          Billing status for one term at a time. Pick a term to see what each student was
          charged, what&rsquo;s been paid toward it (with when each payment came in), and
          what&rsquo;s still due.
        </p>

        <div className="portal-toolbar">
          <div className="portal-field" style={{ marginBottom: 0 }}>
            <label htmlFor="students-term">Term</label>
            <select
              id="students-term"
              className="portal-select"
              value={term}
              onChange={(e) => {
                setTerm(e.target.value);
                setExpandedStudent(null);
              }}
            >
              {allTerms.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field" style={{ marginBottom: 0 }}>
            <label htmlFor="students-class">Class</label>
            <select
              id="students-class"
              className="portal-select"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field" style={{ marginBottom: 0, marginRight: "3rem" }}>
            <label htmlFor="students-search">Search</label>
            <input
              id="students-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student ID, student, or parent name"
            />
          </div>
        </div>

        {visibleStudents.length === 0 ? (
          <p className="portal-empty">
            {query ? "No students or parents match that search." : "No active students in this class."}
          </p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Parent</th>
                  <th>Term</th>
                  <th>Amount of the term</th>
                  <th>Amount paid</th>
                  <th>Amount due</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visibleStudents.map((student) => {
                  const { amountOfTerm, payments, amountPaid, due } = rowsFor(student);
                  const guardians = guardiansFor(student);
                  const isExpanded = expandedStudent === student.name;
                  const lastPayment = payments[0];

                  let dueDisplay;
                  if (amountOfTerm === null) {
                    dueDisplay = amountPaid > 0 ? "No charge posted for this term" : "Not yet posted";
                  } else if (due > 0) {
                    dueDisplay = formatMoney(due);
                  } else if (due === 0) {
                    dueDisplay = "Paid in full";
                  } else {
                    dueDisplay = `Overpaid by ${formatMoney(Math.abs(due))}`;
                  }

                  return (
                    <React.Fragment key={student.name}>
                      <tr>
                        <td style={{ fontFamily: "monospace" }}>{student.id || "—"}</td>
                        <td>{student.name}</td>
                        <td>{student.class}</td>
                        <td>{guardians.length > 0 ? guardians.join(", ") : "No guardian on file"}</td>
                        <td>{term}</td>
                        <td>{amountOfTerm === null ? "Not yet posted" : formatMoney(amountOfTerm)}</td>
                        <td>
                          {amountPaid > 0 ? (
                            <>
                              {formatMoney(amountPaid)}
                              <span style={{ display: "block", fontSize: "0.75rem", color: "var(--muted)" }}>
                                last paid {formatTimestamp(lastPayment.paidAt)}
                              </span>
                            </>
                          ) : (
                            formatMoney(0)
                          )}
                        </td>
                        <td>{dueDisplay}</td>
                        <td>
                          <button
                            className="portal-link-btn"
                            style={{ background: "#6b7280" }}
                            onClick={() => {
                              setExpandedStudent(isExpanded ? null : student.name);
                              setPaymentAmount("");
                              setPaymentError("");
                            }}
                          >
                            {isExpanded ? "Close" : "Record payment"}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={9} style={{ background: "var(--gray-bg)" }}>
                            {amountOfTerm === null ? (
                              <p style={{ fontSize: "0.85rem", color: "var(--muted)", margin: 0 }}>
                                Post this student&rsquo;s {term} tuition on the Post Tuition page
                                before recording a payment against it.
                              </p>
                            ) : (
                              <div
                                style={{
                                  display: "flex",
                                  gap: "0.6rem",
                                  alignItems: "center",
                                  marginBottom: payments.length > 0 ? "0.9rem" : 0,
                                }}
                              >
                                <input
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={paymentAmount}
                                  onChange={(e) => setPaymentAmount(e.target.value)}
                                  placeholder="Amount (₵)"
                                  style={{ maxWidth: 160 }}
                                />
                                <button
                                  className="portal-link-btn"
                                  onClick={() => recordPayment(student)}
                                >
                                  Save payment
                                </button>
                                {paymentError && (
                                  <span style={{ fontSize: "0.8rem", color: "#9a1c1c" }}>
                                    {paymentError}
                                  </span>
                                )}
                              </div>
                            )}

                            {payments.length > 0 && (
                              <>
                                <strong style={{ fontSize: "0.8rem" }}>
                                  Payment history ({payments.length})
                                </strong>
                                <ul style={{ margin: "0.5rem 0 0", paddingLeft: "1.2rem" }}>
                                  {payments.map((p) => (
                                    <li
                                      key={p.id}
                                      style={{
                                        fontSize: "0.85rem",
                                        marginBottom: "0.3rem",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.6rem",
                                      }}
                                    >
                                      {formatMoney(p.amount)} — {formatTimestamp(p.paidAt)}
                                      {p.recordedBy ? ` · recorded by ${p.recordedBy}` : ""}
                                      <button
                                        className="portal-link-btn"
                                        style={{
                                          background: "#9a1c1c",
                                          padding: "0.2rem 0.55rem",
                                          fontSize: "0.72rem",
                                        }}
                                        onClick={async () => {
                                          await deletePaymentRecord(p.id);
                                          forceRender((n) => n + 1);
                                        }}
                                      >
                                        Remove
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              </>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Students;
