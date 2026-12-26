import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { administrativeStaff, subscribeToAdministrativeStaff } from "../AdminPortal/administrativeStaffDirectory";
import { getCurrentAccountant } from "./useCurrentAccountant";
import {
  PAYMENT_METHODS,
  DEDUCTION_PRESETS,
  ALLOWANCE_PRESETS,
  computeTotals,
  fetchStaffSalaryPayment,
  recordStaffSalaryPayment,
} from "./staffSalaryPaymentsStore";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const formatMoney = (n) => `₵${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

const emptyLine = () => ({ name: "", type: "FIXED", value: "" });

const LineEditor = ({ title, lines, setLines, presets, amounts }) => (
  <div style={{ marginBottom: "1.25rem" }}>
    <h3 style={{ marginBottom: "0.5rem" }}>{title}</h3>
    {lines.length === 0 && <p className="portal-empty">None added.</p>}
    {lines.map((line, i) => (
      <div
        key={i}
        style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.5rem", flexWrap: "wrap" }}
      >
        <input
          list={`${title}-presets`}
          placeholder="Name"
          value={line.name}
          onChange={(e) =>
            setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, name: e.target.value } : l)))
          }
          style={{ maxWidth: 200 }}
        />
        <select
          className="portal-select"
          value={line.type}
          onChange={(e) =>
            setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, type: e.target.value } : l)))
          }
        >
          <option value="FIXED">Fixed (₵)</option>
          <option value="PERCENT">Percent (%)</option>
        </select>
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Value"
          value={line.value}
          onChange={(e) =>
            setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, value: e.target.value } : l)))
          }
          style={{ maxWidth: 120 }}
        />
        <span style={{ color: "var(--muted)", fontSize: "0.85rem", minWidth: 90 }}>
          = {formatMoney(amounts[i])}
        </span>
        <button
          type="button"
          className="portal-link-btn"
          style={{ background: "#9a1c1c" }}
          onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== i))}
        >
          Remove
        </button>
      </div>
    ))}
    <datalist id={`${title}-presets`}>
      {presets.map((p) => (
        <option key={p} value={p} />
      ))}
    </datalist>
    <button type="button" className="portal-link-btn" onClick={() => setLines((prev) => [...prev, emptyLine()])}>
      + Add line
    </button>
  </div>
);

// Same payroll form as TeacherPayroll.jsx, mirrored for administrative
// staff instead of teachers.
const StaffPayroll = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const accountant = getCurrentAccountant();

  const now = new Date();
  const year = Number(searchParams.get("year")) || now.getFullYear();
  const month = Number(searchParams.get("month")) || now.getMonth() + 1;

  const [, forceRender] = useState(0);
  useEffect(() => subscribeToAdministrativeStaff(() => forceRender((n) => n + 1)), []);
  const staff = administrativeStaff.find((s) => s.id === id);

  const [baseSalary, setBaseSalary] = useState("");
  const [deductions, setDeductions] = useState([]);
  const [allowances, setAllowances] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("BANK_TRANSFER");
  const [paymentDate, setPaymentDate] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!staff) return;
    let cancelled = false;
    setLoading(true);
    setSaved(false);
    fetchStaffSalaryPayment(id, year, month)
      .then((payment) => {
        if (cancelled) return;
        setExisting(payment);
        if (payment) {
          // "View / edit" on an already-paid month — load what was
          // actually recorded so the accountant can see and amend it.
          setBaseSalary(String(payment.baseSalary));
          setDeductions(payment.deductions.map((d) => ({ ...d, value: String(d.value) })));
          setAllowances(payment.allowances.map((a) => ({ ...a, value: String(a.value) })));
          setPaymentMethod(payment.paymentMethod);
          setPaymentDate(payment.paymentDate);
          setReferenceNumber(payment.referenceNumber || "");
          setNotes(payment.notes || "");
        } else {
          setBaseSalary(staff.baseSalary != null ? String(staff.baseSalary) : "");
          setDeductions([]);
          setAllowances([]);
          setPaymentMethod("BANK_TRANSFER");
          setPaymentDate(new Date().toISOString().split("T")[0]);
          setReferenceNumber("");
          setNotes("");
        }
      })
      .catch((err) => !cancelled && setError(err.message || "Couldn't load payroll for this month."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, year, month, staff?.id]);

  const totals = useMemo(
    () =>
      computeTotals({
        baseSalary,
        allowances: allowances.map((a) => ({ ...a, value: Number(a.value) || 0 })),
        deductions: deductions.map((d) => ({ ...d, value: Number(d.value) || 0 })),
      }),
    [baseSalary, allowances, deductions],
  );

  if (!staff) {
    return (
      <div className="admin-section-card">
        <p className="portal-empty">{loading ? "Loading…" : "No staff member found with this ID."}</p>
        <Link to="/portal/accountant/staff">&larr; Back to staff</Link>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    if (!paymentDate) {
      setError("Payment date is required.");
      return;
    }
    if (paymentDate < new Date().toISOString().split("T")[0]) {
      setError("Payment date can't be in the past.");
      return;
    }
    if (!referenceNumber.trim()) {
      setError("Reference number is required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        staffId: id,
        year,
        month,
        baseSalary: Number(baseSalary) || 0,
        deductions: deductions.map((d) => ({ name: d.name, type: d.type, value: Number(d.value) || 0 })),
        allowances: allowances.map((a) => ({ name: a.name, type: a.type, value: Number(a.value) || 0 })),
        grossPay: totals.grossPay,
        totalDeductions: totals.totalDeductions,
        netPay: totals.netPay,
        paymentMethod,
        paymentDate,
        referenceNumber: referenceNumber.trim(),
        notes: notes.trim() || null,
        recordedBy: accountant?.name || "Accountant",
      };
      const savedPayment = await recordStaffSalaryPayment(payload);
      setExisting(savedPayment);
      setSaved(true);
      // Clear the inputs so the form reads as "done" — the receipt number,
      // recorded-at timestamp and the "already marked Paid" notice above
      // still read from `existing`, so the record itself isn't lost.
      setBaseSalary("");
      setDeductions([]);
      setAllowances([]);
      setPaymentMethod("BANK_TRANSFER");
      setPaymentDate("");
      setReferenceNumber("");
      setNotes("");
    } catch (err) {
      setError(err.message || "Couldn't save this payment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Link to="/portal/accountant/staff" style={{ fontSize: "0.85rem" }}>
        &larr; Back to staff
      </Link>

      <div className="admin-section-card" style={{ marginTop: "0.75rem" }}>
        <h2 style={{ marginBottom: "0.2rem" }}>{staff.name}</h2>
        <p style={{ color: "var(--muted)", marginBottom: 0 }}>
          {staff.email || "No email on file"} &middot; {staff.phone || "No phone on file"}
        </p>
      </div>

      <form className="admin-section-card" onSubmit={handleSave}>
        <h2>
          Record payment — {MONTH_NAMES[month - 1]} {year}
        </h2>
        {existing && (
          <p className="portal-notice">
            Already marked Paid for this month (recorded by {existing.recordedBy || "—"} on{" "}
            {existing.paymentDate}). Saving again will update this record.
          </p>
        )}

        <div className="portal-field">
          <label>Payment received number</label>
          <input value={existing ? existing.paymentReceivedNumber : "Generated automatically on save"} readOnly />
          <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0.25rem 0 0" }}>
            A system-issued 12-digit receipt number — assigned once when this month is first
            saved and never changes after that, even if you edit the record later.
          </p>
        </div>

        {existing && (
          <p>
            <strong>Recorded at:</strong> {new Date(existing.recordedAt).toLocaleString()}
            <br />
            <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
              When this month&rsquo;s payment was first entered — fixed by the system, not editable.
            </span>
          </p>
        )}
        {error && <p className="portal-notice">{error}</p>}
        {loading ? (
          <p className="portal-empty">Loading…</p>
        ) : (
          <>
            <div className="portal-field">
              <label htmlFor="payroll-base-salary">Base salary (GHS)</label>
              <input
                id="payroll-base-salary"
                type="number"
                min="0"
                step="0.01"
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value)}
                style={{ maxWidth: 180 }}
              />
              <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0.25rem 0 0" }}>
                Pre-filled from the staff member&rsquo;s profile — editing this only affects
                this month&rsquo;s record.
              </p>
            </div>

            <LineEditor
              title="Allowances"
              lines={allowances}
              setLines={setAllowances}
              presets={ALLOWANCE_PRESETS}
              amounts={totals.allowanceAmounts}
            />
            <LineEditor
              title="Deductions"
              lines={deductions}
              setLines={setDeductions}
              presets={DEDUCTION_PRESETS}
              amounts={totals.deductionAmounts}
            />

            <div className="admin-stat-grid" style={{ margin: "1rem 0" }}>
              <div className="admin-stat-card">
                <div>
                  <p className="admin-stat-value">{formatMoney(totals.grossPay)}</p>
                  <p className="admin-stat-label">Gross pay</p>
                </div>
              </div>
              <div className="admin-stat-card">
                <div>
                  <p className="admin-stat-value">{formatMoney(totals.totalDeductions)}</p>
                  <p className="admin-stat-label">Total deductions</p>
                </div>
              </div>
              <div className="admin-stat-card">
                <div>
                  <p className="admin-stat-value">{formatMoney(totals.netPay)}</p>
                  <p className="admin-stat-label">Net pay</p>
                </div>
              </div>
            </div>

            <div className="portal-field">
              <label htmlFor="payroll-method">Payment method</label>
              <select
                id="payroll-method"
                className="portal-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="portal-field">
              <label htmlFor="payroll-date">Payment date</label>
              <input
                id="payroll-date"
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>

            <div className="portal-field">
              <label htmlFor="payroll-reference">Reference number</label>
              <input
                id="payroll-reference"
                required
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="Bank or MoMo transaction ID"
              />
            </div>

            <div className="portal-field">
              <label htmlFor="payroll-notes">
                Notes <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
              </label>
              <textarea
                id="payroll-notes"
                className="portal-select"
                rows={2}
                style={{ width: "100%", maxWidth: 480, fontFamily: "inherit" }}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button type="submit" className="portal-link-btn" disabled={saving}>
              {saving ? "Saving…" : "Save payment"}
            </button>
            {saved && <p className="portal-success">Saved — this month is now marked Paid.</p>}
          </>
        )}
      </form>
    </div>
  );
};

export default StaffPayroll;
