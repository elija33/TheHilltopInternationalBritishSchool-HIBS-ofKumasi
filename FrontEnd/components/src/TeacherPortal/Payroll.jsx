import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { jsPDF } from "jspdf";
import { fullName } from "../AdminPortal/teacherData";
import {
  PAYMENT_METHODS,
  computeTotals,
  fetchSalaryPaymentsForTeacher,
} from "../AccountantPortal/salaryPaymentsStore";

const METHOD_LABEL = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.value, m.label]));

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const formatMoney = (n) => `₵${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

// Shows both the rate and the GHS amount it worked out to — a Fixed line's
// value already is the amount, so it's shown once, not twice.
const lineLabel = (line, amount) =>
  line.type === "PERCENT"
    ? `${line.name} (${line.value}% = ${formatMoney(amount)})`
    : `${line.name} (${formatMoney(amount)})`;

// A row isn't shown on screen — clicking it downloads a read-only payslip
// PDF instead, built as plain text (no inputs, nothing editable).
const downloadPayslip = (payment, teacher) => {
  const totals = computeTotals({
    baseSalary: payment.baseSalary,
    allowances: payment.allowances,
    deductions: payment.deductions,
  });

  const doc = new jsPDF();
  let y = 20;
  const line = (text, size = 11, gap = 8) => {
    doc.setFontSize(size);
    doc.text(text, 20, y);
    y += gap;
  };

  line("Payslip", 16, 12);
  line(`${MONTH_NAMES[payment.month - 1]} ${payment.year} — ${fullName(teacher)}`, 12, 10);
  line(`Phone: ${teacher.phone || "—"}`);
  line(`Payment received number: ${payment.paymentReceivedNumber || "—"}`);
  y += 2;

  line(`Base salary: ${formatMoney(payment.baseSalary)}`);
  line("Allowances:");
  if (payment.allowances.length > 0) {
    payment.allowances.forEach((a, i) => line(`  - ${lineLabel(a, totals.allowanceAmounts[i])}`));
  } else {
    line("  None");
  }
  line("Deductions:");
  if (payment.deductions.length > 0) {
    payment.deductions.forEach((d, i) => line(`  - ${lineLabel(d, totals.deductionAmounts[i])}`));
  } else {
    line("  None");
  }
  y += 2;
  line(`Gross pay: ${formatMoney(payment.grossPay)}`);
  line(`Total deductions: ${formatMoney(payment.totalDeductions)}`);
  line(`Net pay: ${formatMoney(payment.netPay)}`, 13);
  y += 2;
  line(`Payment method: ${METHOD_LABEL[payment.paymentMethod] || payment.paymentMethod}`);
  line(`Payment date: ${payment.paymentDate}`);
  if (payment.notes) {
    line("Notes:");
    doc.splitTextToSize(payment.notes, 170).forEach((part) => line(`  ${part}`));
  }

  doc.save(`Payslip-${fullName(teacher)}-${MONTH_NAMES[payment.month - 1]}-${payment.year}.pdf`);
};

// Read-only breakdown of a single month's payment — no inputs, nothing editable.
const PaymentDetail = ({ payment, teacher, onClose }) => {
  const totals = computeTotals({
    baseSalary: payment.baseSalary,
    allowances: payment.allowances,
    deductions: payment.deductions,
  });

  return (
    <div className="admin-section-card" style={{ marginTop: "1rem" }}>
      <div className="portal-toolbar">
        <h3 style={{ margin: 0 }}>
          {MONTH_NAMES[payment.month - 1]} {payment.year} — {fullName(teacher)}
        </h3>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="button" className="portal-link-btn" onClick={() => downloadPayslip(payment, teacher)}>
            Download PDF
          </button>
          <button type="button" className="portal-link-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div className="admin-stat-grid" style={{ margin: "1rem 0" }}>
        <div className="admin-stat-card">
          <div>
            <p className="admin-stat-value">{formatMoney(payment.baseSalary)}</p>
            <p className="admin-stat-label">Base salary</p>
          </div>
        </div>
        <div className="admin-stat-card">
          <div>
            <p className="admin-stat-value">{formatMoney(payment.grossPay)}</p>
            <p className="admin-stat-label">Gross pay</p>
          </div>
        </div>
        <div className="admin-stat-card">
          <div>
            <p className="admin-stat-value">{formatMoney(payment.totalDeductions)}</p>
            <p className="admin-stat-label">Total deductions</p>
          </div>
        </div>
        <div className="admin-stat-card">
          <div>
            <p className="admin-stat-value">{formatMoney(payment.netPay)}</p>
            <p className="admin-stat-label">Net pay</p>
          </div>
        </div>
      </div>

      <p style={{ marginBottom: "0.25rem" }}>
        <strong>Allowances:</strong>
      </p>
      {payment.allowances.length > 0 ? (
        <ul style={{ marginTop: 0 }}>
          {payment.allowances.map((a, i) => (
            <li key={i}>{lineLabel(a, totals.allowanceAmounts[i])}</li>
          ))}
        </ul>
      ) : (
        <p className="portal-empty">None</p>
      )}

      <p style={{ marginBottom: "0.25rem" }}>
        <strong>Deductions:</strong>
      </p>
      {payment.deductions.length > 0 ? (
        <ul style={{ marginTop: 0 }}>
          {payment.deductions.map((d, i) => (
            <li key={i}>{lineLabel(d, totals.deductionAmounts[i])}</li>
          ))}
        </ul>
      ) : (
        <p className="portal-empty">None</p>
      )}
      <p>
        <strong>Payment method:</strong> {METHOD_LABEL[payment.paymentMethod] || payment.paymentMethod}
      </p>
      <p>
        <strong>Payment date:</strong> {payment.paymentDate}
      </p>
      <p>
        <strong>Payment received number:</strong> {payment.paymentReceivedNumber || "—"}
      </p>
      {payment.notes && (
        <p>
          <strong>Notes:</strong> {payment.notes}
        </p>
      )}
    </div>
  );
};

// Read-only — a teacher can see their own payroll history, not edit it.
const Payroll = () => {
  const { teacher } = useOutletContext();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchSalaryPaymentsForTeacher(teacher.id)
      .then((rows) => !cancelled && setPayments(rows))
      .catch((err) => !cancelled && setError(err.message || "Couldn't load your payroll history."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [teacher.id]);

  // Most recent 6 months — the backend already orders by year/month desc.
  const visible = payments.slice(0, 6);
  const selected = payments.find((p) => p.id === selectedId) || null;

  return (
    <div>
      <div className="admin-section-card">
        <h2>Payroll</h2>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1rem" }}>
          Click a month to view it, or download its payslip as a PDF.
        </p>
        {error && <p className="portal-notice">{error}</p>}
        {loading ? (
          <p className="portal-empty">Loading…</p>
        ) : visible.length === 0 ? (
          <p className="portal-empty">No payroll records yet.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Full name</th>
                  <th>Phone number</th>
                  <th>Payment received number</th>
                  <th>Payment method</th>
                  <th>Payment date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p.id} onClick={() => setSelectedId(p.id)} style={{ cursor: "pointer" }}>
                    <td>{fullName(teacher)}</td>
                    <td>{teacher.phone || "—"}</td>
                    <td>{p.paymentReceivedNumber || "—"}</td>
                    <td>{METHOD_LABEL[p.paymentMethod] || p.paymentMethod}</td>
                    <td>{p.paymentDate}</td>
                    <td>
                      <button
                        type="button"
                        className="portal-link-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadPayslip(p, teacher);
                        }}
                      >
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <PaymentDetail payment={selected} teacher={teacher} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
};

export default Payroll;
