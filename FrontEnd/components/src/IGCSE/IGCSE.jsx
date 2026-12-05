import React from "react";
import { Link } from "react-router-dom";
import "../styles.css";
import "../Home/HomePage.css";
import "./IGCSE.css";

const STATS = [
  { value: "5–9", label: "Subjects per student" },
  { value: "A*–G", label: "International grading" },
  { value: "May/June", label: "On-site exam session" },
  { value: "Age 16", label: "Final assessment, end of Year 11" },
];

const JOURNEY = [
  {
    years: "Years 4–8",
    title: "Foundation",
    body: "A broad Cambridge curriculum across English, Maths, Science, languages and the arts.",
  },
  {
    years: "Year 9",
    title: "Transition",
    body: "Students prepare to choose between Science, Arts or Business options.",
  },
  {
    years: "Years 10–11",
    title: "IGCSE",
    body: "Core subjects plus chosen options, ending in final IGCSE exams.",
    active: true,
  },
  {
    years: "Years 12–13",
    title: "A Level",
    body: "The preferred entry level for top-rated universities.",
  },
];

const DEVELOPS = [
  { icon: "💡", title: "Applying knowledge", body: "Using what they learn in both familiar and new situations." },
  { icon: "🔍", title: "Intellectual enquiry", body: "Asking questions, investigating and thinking critically." },
  { icon: "🔄", title: "Flexibility", body: "Responding confidently to change and new challenges." },
];

const SUBJECT_GROUPS = [
  { icon: "⭐", title: "Core", countLabel: "Required", subjects: ["First Language English", "Extended Maths"] },
  { icon: "🔬", title: "Sciences", countLabel: "3 subjects", subjects: ["Biology", "Chemistry", "Physics"] },
  {
    icon: "💼",
    title: "Business & Humanities",
    countLabel: "4 subjects",
    subjects: ["Accounting", "Economics", "Geography", "Business Studies"],
  },
  { icon: "➗", title: "Further Maths", countLabel: "1 subject", subjects: ["Additional Maths"] },
  { icon: "💻", title: "Technology", countLabel: "1 subject", subjects: ["ICT"] },
  { icon: "🗣️", title: "Languages", countLabel: "1 subject", subjects: ["French"] },
];

const ASSESSMENT_METHODS = [
  { icon: "📝", title: "Written exams", body: "Papers in every subject" },
  { icon: "🎙️", title: "Oral tests", body: "Speaking and listening in languages" },
  { icon: "🧪", title: "Practical assessments", body: "Hands-on work in the sciences" },
];

const GRADES = [
  { label: "A*", bg: "#ffd83b", color: "#11672c" },
  { label: "A", bg: "#f0c419", color: "#11672c" },
  { label: "B", bg: "#c7b955", color: "#11672c" },
  { label: "C", bg: "#8fbf5a", color: "#ffffff" },
  { label: "D", bg: "#5fa852", color: "#ffffff" },
  { label: "E", bg: "#3d8f45", color: "#ffffff" },
  { label: "F", bg: "#237a3b", color: "#ffffff" },
  { label: "G", bg: "#11672c", color: "#ffffff" },
];

const CORE_SUBJECTS = ["English", "Mathematics", "ICT", "French"];
const YEAR6_8_ONLY = ["Science", "Global Perspectives", "Religious Studies", "Art & Design", "Physical Education"];
const YEAR9_ONLY = ["Biology", "Physics", "Chemistry", "Economics", "Business Studies", "Accounting"];

const Check = ({ on }) => (
  <span className={`igcse-check ${on ? "on" : "off"}`}>{on ? "✓" : "–"}</span>
);

const IGCSE = () => {
  return (
    <div>
      <section className="igcse-hero">
        <div className="hp-container">
          <p className="igcse-breadcrumb">
            <Link to="/">Home</Link> / IGCSE
          </p>

          <div className="igcse-accredit-badge">
            <span className="igcse-accredit-icon" role="img" aria-label="Cambridge accreditation">
              🎓
            </span>
            <div>
              <strong>Cambridge Associate School</strong>
              <p>Accredited by Cambridge Assessment International Education since 2010</p>
            </div>
          </div>

          <p className="hp-section-eyebrow" style={{ color: "#ffd83b" }}>
            Cambridge International Curriculum
          </p>
          <h1>Cambridge IGCSE at HIBS</h1>
          <p className="igcse-hero-sub">
            A world-recognised qualification that builds high academic performance and
            prepares students for A Level, university and beyond.
          </p>

          <div className="igcse-hero-actions">
            <Link to="/apply" className="hp-hero-cta-primary">
              Apply Now &rarr;
            </Link>
            <a href="#igcse-subjects" className="hp-hero-cta-secondary">
              View subjects
            </a>
          </div>
        </div>

        <div className="hp-container igcse-stats-row">
          {STATS.map((s) => (
            <div className="igcse-stat-card" key={s.label}>
              <p className="igcse-stat-value">{s.value}</p>
              <p className="igcse-stat-label">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="igcse-journey-section">
        <div className="hp-container">
          <p className="hp-section-eyebrow">The HIBS Journey</p>
          <h2>Cambridge from Year 4 to Year 13</h2>
          <p className="igcse-section-sub">Every stage builds toward the next, from strong foundations to university entry.</p>

          <div className="igcse-journey">
            {JOURNEY.map((step, i) => (
              <React.Fragment key={step.title}>
                <div className="igcse-journey-step">
                  <span className={`igcse-journey-num ${step.active ? "active" : ""}`}>{i + 1}</span>
                  <div className={`igcse-journey-body ${step.active ? "active" : ""}`}>
                    <p className="igcse-journey-years">{step.years}</p>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </div>
                {i < JOURNEY.length - 1 && <span className="igcse-journey-connector" aria-hidden="true" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <section className="igcse-develops-section">
        <div className="hp-container">
          <p className="hp-section-eyebrow">What IGCSE Develops</p>
          <h2>Knowledge, understanding and skills</h2>

          <div className="igcse-develops-grid">
            {DEVELOPS.map((d) => (
              <div className="igcse-develops-card" key={d.title}>
                <span className="igcse-develops-icon">{d.icon}</span>
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="igcse-subjects-section" id="igcse-subjects">
        <div className="hp-container">
          <p className="hp-section-eyebrow">Subjects Offered</p>
          <h2>Choose 5 to 9 IGCSE subjects</h2>
          <p className="igcse-section-sub">Students take core subjects plus options in the Sciences, Business or Humanities.</p>

          <div className="igcse-subjects-grid">
            {SUBJECT_GROUPS.map((g) => (
              <div className="igcse-subject-card" key={g.title}>
                <div className="igcse-subject-card-header">
                  <span className="igcse-subject-icon">{g.icon}</span>
                  <h3>{g.title}</h3>
                  <span className="igcse-subject-count">{g.countLabel}</span>
                </div>
                <div className="igcse-subject-pills">
                  {g.subjects.map((s) => (
                    <span key={s} className={`igcse-subject-pill ${g.title === "Core" ? "required" : ""}`}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="igcse-assessment-section">
        <div className="hp-container">
          <p className="hp-section-eyebrow on-dark">Assessment</p>
          <h2>How students are assessed</h2>
          <p className="igcse-assessment-sub">
            Final assessments take place at the end of Year 11, sat on-site at HIBS in the
            May/June session.
          </p>

          <div className="igcse-assessment-grid">
            <div className="igcse-assessment-methods">
              {ASSESSMENT_METHODS.map((m) => (
                <div className="igcse-assessment-method" key={m.title}>
                  <span className="igcse-assessment-icon">{m.icon}</span>
                  <div>
                    <h4>{m.title}</h4>
                    <p>{m.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="igcse-grading-card">
              <h3>Internationally benchmarked grading</h3>
              <p>Every student&rsquo;s performance is measured on the same scale used worldwide.</p>
              <div className="igcse-grading-scale">
                {GRADES.map((g) => (
                  <span key={g.label} className="igcse-grade-chip" style={{ background: g.bg, color: g.color }}>
                    {g.label}
                  </span>
                ))}
              </div>
              <div className="igcse-grading-labels">
                <span>Highest</span>
                <span>Lowest pass</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="igcse-before-section">
        <div className="hp-container">
          <p className="hp-section-eyebrow">Before IGCSE</p>
          <h2>Subjects from Year 6 to Year 9</h2>
          <p className="igcse-section-sub">How the curriculum narrows toward IGCSE options.</p>

          <div className="igcse-table-wrap">
            <table className="igcse-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Year 6&ndash;8</th>
                  <th>Year 9</th>
                </tr>
              </thead>
              <tbody>
                <tr className="igcse-table-group">
                  <td colSpan={3}>Core subjects</td>
                </tr>
                {CORE_SUBJECTS.map((s) => (
                  <tr key={s}>
                    <td>{s}</td>
                    <td><Check on /></td>
                    <td><Check on /></td>
                  </tr>
                ))}

                <tr className="igcse-table-group">
                  <td colSpan={3}>Year 6&ndash;8 foundation</td>
                </tr>
                {YEAR6_8_ONLY.map((s) => (
                  <tr key={s}>
                    <td>{s}</td>
                    <td><Check on /></td>
                    <td><Check on={false} /></td>
                  </tr>
                ))}

                <tr className="igcse-table-group">
                  <td colSpan={3}>Year 9 specialist (IGCSE preparation)</td>
                </tr>
                {YEAR9_ONLY.map((s) => (
                  <tr key={s}>
                    <td>{s}</td>
                    <td><Check on={false} /></td>
                    <td><Check on /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="hp-container igcse-cta-row">
        <div className="igcse-cta-card next">
          <p className="hp-section-eyebrow">Next Stage</p>
          <h3>A Level at HIBS</h3>
          <p>See the A Level subjects students progress to after IGCSE.</p>
          <Link to="/a-level" className="igcse-cta-link">
            Explore A Level &rarr;
          </Link>
        </div>
        <div className="igcse-cta-card admissions">
          <p className="hp-section-eyebrow on-dark">Admissions</p>
          <h3>Join HIBS</h3>
          <p>Start your child&rsquo;s Cambridge journey with us.</p>
          <Link to="/apply" className="igcse-cta-link on-dark">
            Apply Now &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
};

export default IGCSE;
