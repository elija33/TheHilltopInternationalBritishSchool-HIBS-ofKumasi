import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles.css";
import "../Home/HomePage.css";
import "./Alumni.css";
import { alumniProfiles, subscribeToAlumniProfiles } from "../AdminPortal/alumniDirectory";

const TITLE_TOKENS = new Set(["mr", "mrs", "ms", "dr", "rev", "very", "madam", "prof"]);

// Strips honorifics (Mr./Dr./Rev./Madam…) and takes the first letter of the
// first remaining word and the first letter of the last — same helper as
// Board of Directors / Our PTA / Administrative Staff, duplicated here
// rather than shared across pages.
const initials = (rawName) => {
  const base = rawName.split("—")[0].split(",")[0].trim();
  const words = base
    .split(/\s+/)
    .map((w) => w.replace(/\./g, ""))
    .filter((w) => w && !TITLE_TOKENS.has(w.toLowerCase()));
  if (words.length === 0) return "";
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
};

const AlumniCard = ({ member }) => (
  <div className="alumni-card">
    <div className="alumni-card-photo">
      <div className="alumni-avatar">
        {member.photoDataUrl ? <img src={member.photoDataUrl} alt={member.name} /> : initials(member.name)}
      </div>
    </div>
    <div className="alumni-card-body">
      <span className="alumni-year-badge">Class of {member.completionYear}</span>
      <h3>{member.name}</h3>
      {member.bio ? (
        <p className="alumni-bio">{member.bio}</p>
      ) : (
        <p className="alumni-bio-empty">More to come about what they&rsquo;re doing now.</p>
      )}
    </div>
  </div>
);

const Alumni = () => {
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToAlumniProfiles(() => forceRender((n) => n + 1)), []);

  const sorted = [...alumniProfiles].sort((a, b) => Number(b.completionYear) - Number(a.completionYear));

  return (
    <div>
      <section className="alumni-hero">
        <div className="hp-container">
          <p className="alumni-breadcrumb">
            <Link to="/">Home</Link> / Alumni
          </p>
          <p className="hp-section-eyebrow" style={{ color: "#ffd83b" }}>
            Our Alumni
          </p>
          <h1>Where HIBS Graduates Go</h1>
          <p>
            A look at former students of The Hilltop International British School and what
            they&rsquo;re doing today.
          </p>
        </div>
      </section>

      <section className="alumni-grid-section">
        <div className="hp-container">
          {sorted.length === 0 ? (
            <p className="portal-empty">Alumni profiles will be listed here soon.</p>
          ) : (
            <div className="alumni-grid">
              {sorted.map((m) => (
                <AlumniCard member={m} key={m.id} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Alumni;
