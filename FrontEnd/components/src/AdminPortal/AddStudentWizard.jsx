import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { students, generateStudentId, addStudent } from "./mockData";
import { CLASS_LIST } from "./teacherData";

const composeName = (first, middle, last) =>
  [first, middle, last]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" ");

const NameFields = ({
  idPrefix,
  legend,
  first,
  middle,
  last,
  onFirst,
  onMiddle,
  onLast,
  phone,
  onPhone,
  email,
  onEmail,
}) => (
  <>
    <h3 style={{ fontSize: "0.95rem", color: "var(--green-dark)", margin: "1.5rem 0 0.75rem" }}>
      {legend}
    </h3>
    <div className="af-row" style={{ "--af-cols": 3 }}>
      <div className="portal-field">
        <label htmlFor={`${idPrefix}-first`}>First name</label>
        <input id={`${idPrefix}-first`} value={first} onChange={(e) => onFirst(e.target.value)} />
      </div>
      <div className="portal-field">
        <label htmlFor={`${idPrefix}-middle`}>Middle name</label>
        <input id={`${idPrefix}-middle`} value={middle} onChange={(e) => onMiddle(e.target.value)} />
      </div>
      <div className="portal-field">
        <label htmlFor={`${idPrefix}-last`}>Last name</label>
        <input id={`${idPrefix}-last`} value={last} onChange={(e) => onLast(e.target.value)} />
      </div>
    </div>
    <div className="af-row" style={{ "--af-cols": 2 }}>
      <div className="portal-field">
        <label htmlFor={`${idPrefix}-phone`}>Phone</label>
        <input
          id={`${idPrefix}-phone`}
          type="tel"
          value={phone}
          onChange={(e) => onPhone(e.target.value)}
          placeholder="024 123 4567"
        />
      </div>
      <div className="portal-field">
        <label htmlFor={`${idPrefix}-email`}>Email</label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          value={email}
          onChange={(e) => onEmail(e.target.value)}
          placeholder="parent@gmail.com"
        />
      </div>
    </div>
  </>
);

const AddStudentWizard = ({ basePath = "/portal/admin" }) => {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [className, setClassName] = useState(CLASS_LIST[0]);

  const [fatherFirstName, setFatherFirstName] = useState("");
  const [fatherMiddleName, setFatherMiddleName] = useState("");
  const [fatherLastName, setFatherLastName] = useState("");
  const [fatherPhone, setFatherPhone] = useState("");
  const [fatherEmail, setFatherEmail] = useState("");

  const [motherFirstName, setMotherFirstName] = useState("");
  const [motherMiddleName, setMotherMiddleName] = useState("");
  const [motherLastName, setMotherLastName] = useState("");
  const [motherPhone, setMotherPhone] = useState("");
  const [motherEmail, setMotherEmail] = useState("");

  const [error, setError] = useState("");
  const [step, setStep] = useState("form");
  const [draft, setDraft] = useState(null);
  const [createdStudent, setCreatedStudent] = useState(null);

  const studentsListPath = `${basePath}/students`;

  const handleReview = (e) => {
    e.preventDefault();
    setError("");

    const fullName = composeName(firstName, middleName, lastName);
    const fatherName = composeName(fatherFirstName, fatherMiddleName, fatherLastName);
    const motherName = composeName(motherFirstName, motherMiddleName, motherLastName);

    if (!firstName.trim() || !lastName.trim()) {
      setError("Student first name and last name are required.");
      return;
    }
    if (!fatherName && !motherName) {
      setError("Enter at least one parent/guardian's name (father or mother).");
      return;
    }
    if (fatherName && (!fatherPhone.trim() || !fatherEmail.trim())) {
      setError("Father's phone number and email are required.");
      return;
    }
    if (motherName && (!motherPhone.trim() || !motherEmail.trim())) {
      setError("Mother's phone number and email are required.");
      return;
    }
    if (students.some((s) => s.name.toLowerCase() === fullName.toLowerCase())) {
      setError("A student with that name already exists.");
      return;
    }

    // Generated now so it can be previewed, but nothing is saved to the
    // students list until the review screen's Submit button is clicked.
    let previewId;
    try {
      previewId = generateStudentId(students);
    } catch (err) {
      setError(err.message);
      return;
    }

    setDraft({
      id: previewId,
      name: fullName,
      firstName: firstName.trim(),
      middleName: middleName.trim() || null,
      lastName: lastName.trim(),
      class: className,
      fatherName: fatherName || null,
      fatherPhone: fatherPhone.trim() || null,
      fatherEmail: fatherEmail.trim() || null,
      motherName: motherName || null,
      motherPhone: motherPhone.trim() || null,
      motherEmail: motherEmail.trim() || null,
    });
    setStep("review");
  };

  const handleBackToEdit = () => {
    setStep("form");
  };

  const handleConfirmSubmit = async () => {
    setError("");

    // Re-check for a duplicate in case something changed since the review step was shown.
    if (students.some((s) => s.name.toLowerCase() === draft.name.toLowerCase())) {
      setError("A student with that name already exists.");
      setStep("form");
      return;
    }

    // The previewed ID is used as-is unless another student has since taken it
    // (e.g. created from another tab while this review screen was open).
    let id = draft.id;
    if (students.some((s) => s.id === id)) {
      try {
        id = generateStudentId(students);
      } catch (err) {
        setError(err.message);
        return;
      }
    }

    const newStudent = { ...draft, id, status: "active" };
    try {
      await addStudent(newStudent);
    } catch (err) {
      setError(err.message || "Couldn't create that student — try again.");
      return;
    }
    setCreatedStudent(newStudent);
    setStep("created");
  };

  if (step === "review" || step === "created") {
    const record = step === "created" ? createdStudent : draft;
    return (
      <div>
        <div className="admin-section-card">
          <h2>{step === "created" ? "Student account created" : "Review student details"}</h2>
          <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "1.25rem" }}>
            {step === "created"
              ? `An account has been created for ${record.name}, ID: ${record.id}.`
              : "Nothing has been saved yet. Check the details below, then click Submit to create the account."}
          </p>

          <div className="af-review-grid">
            <div className="af-review-item">
              <p className="k">Student ID</p>
              <p className="v" style={{ fontFamily: "monospace", fontWeight: 700 }}>
                {record.id}
              </p>
            </div>
            <div className="af-review-item">
              <p className="k">Full name</p>
              <p className="v">{record.name}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Class</p>
              <p className="v">{record.class}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Status</p>
              <p className="v">{step === "created" ? "Active" : "Not created yet"}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Father&rsquo;s name</p>
              <p className="v">{record.fatherName || "Not provided"}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Father&rsquo;s phone</p>
              <p className="v">{record.fatherPhone || "Not provided"}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Father&rsquo;s email</p>
              <p className="v">{record.fatherEmail || "Not provided"}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Mother&rsquo;s full name</p>
              <p className="v">{record.motherName || "Not provided"}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Mother&rsquo;s phone</p>
              <p className="v">{record.motherPhone || "Not provided"}</p>
            </div>
            <div className="af-review-item">
              <p className="k">Mother&rsquo;s email</p>
              <p className="v">{record.motherEmail || "Not provided"}</p>
            </div>
          </div>

          {error && <p className="portal-notice">{error}</p>}

          <div style={{ display: "flex", gap: "0.6rem", marginTop: "1.5rem" }}>
            {step === "created" ? (
              <button className="portal-link-btn" onClick={() => navigate(studentsListPath)}>
                Back to Students
              </button>
            ) : (
              <>
                <button type="button" className="portal-link-btn" onClick={handleConfirmSubmit}>
                  Submit
                </button>
                <button
                  type="button"
                  className="portal-link-btn"
                  style={{ background: "#6b7280" }}
                  onClick={handleBackToEdit}
                >
                  Back to edit
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-section-card">
        <h2>Create new student account</h2>
        <form onSubmit={handleReview}>
          <h3 style={{ fontSize: "0.95rem", color: "var(--green-dark)", margin: "0 0 0.75rem" }}>
            Student information
          </h3>
          <div className="af-row" style={{ "--af-cols": 3 }}>
            <div className="portal-field">
              <label htmlFor="student-first">First name</label>
              <input
                id="student-first"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  setError("");
                }}
                placeholder="e.g. Kofi"
              />
            </div>
            <div className="portal-field">
              <label htmlFor="student-middle">Middle name</label>
              <input
                id="student-middle"
                value={middleName}
                onChange={(e) => setMiddleName(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div className="portal-field">
              <label htmlFor="student-last">Last name</label>
              <input
                id="student-last"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  setError("");
                }}
                placeholder="e.g. Darko"
              />
            </div>
          </div>
          <div className="portal-field">
            <label htmlFor="student-class">Class</label>
            <select
              id="student-class"
              className="portal-select"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            >
              {CLASS_LIST.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: "1.5rem 0 0" }}>
            At least one parent/guardian is required below (father or mother — both if you have
            them). Whichever one you fill in, their name, phone number, and email are all
            required. This is for the school&rsquo;s records only and doesn&rsquo;t create a
            Parent Portal login; that&rsquo;s done separately from the Parents page.
          </p>

          <NameFields
            idPrefix="father"
            legend="Student's father"
            first={fatherFirstName}
            middle={fatherMiddleName}
            last={fatherLastName}
            onFirst={setFatherFirstName}
            onMiddle={setFatherMiddleName}
            onLast={setFatherLastName}
            phone={fatherPhone}
            onPhone={setFatherPhone}
            email={fatherEmail}
            onEmail={setFatherEmail}
          />

          <NameFields
            idPrefix="mother"
            legend="Student's mother"
            first={motherFirstName}
            middle={motherMiddleName}
            last={motherLastName}
            onFirst={setMotherFirstName}
            onMiddle={setMotherMiddleName}
            onLast={setMotherLastName}
            phone={motherPhone}
            onPhone={setMotherPhone}
            email={motherEmail}
            onEmail={setMotherEmail}
          />

          {error && <p className="portal-notice">{error}</p>}

          <div style={{ display: "flex", gap: "0.6rem", marginTop: "1.5rem" }}>
            <button type="submit" className="portal-link-btn">
              Review details
            </button>
            <button
              type="button"
              className="portal-link-btn"
              style={{ background: "#6b7280" }}
              onClick={() => navigate(studentsListPath)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStudentWizard;
