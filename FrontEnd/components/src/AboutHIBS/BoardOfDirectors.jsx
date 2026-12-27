import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles.css";
import "../Home/HomePage.css";
import "./BoardOfDirectorsPage.css";
import { boardMembers, subscribeToBoardMembers } from "../AdminPortal/boardMembers";

const TITLE_TOKENS = new Set(["mr", "mrs", "ms", "dr", "rev", "very", "madam", "prof"]);

// Strips honorifics (Mr./Dr./Rev./Very Rev./Madam…) and any trailing
// credentials after a comma or em-dash, then takes the first letter of the
// first remaining word and the first letter of the last — e.g. "Rev. Dr.
// Douglas Okona Frimpong" -> "DF".
const initials = (rawName) => {
  const base = rawName.split("—")[0].split(",")[0].trim();
  const words = base
    .split(/\s+/)
    .map((w) => w.replace(/\./g, ""))
    .filter((w) => w && !TITLE_TOKENS.has(w.toLowerCase()));
  if (words.length === 0) return "";
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
};

const BIO_TRUNCATE_AT = 100;

const MemberBio = ({ bio }) => {
  const [expanded, setExpanded] = useState(false);
  if (!bio) return null;
  const needsTruncation = bio.length > BIO_TRUNCATE_AT;

  return (
    <p className="bod-bio">
      {expanded || !needsTruncation ? bio : `${bio.slice(0, BIO_TRUNCATE_AT - 5).trim()}…`}
      {needsTruncation && (
        <>
          {" "}
          <button
            type="button"
            className="bod-read-more"
            onClick={() => setExpanded((e) => !e)}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        </>
      )}
    </p>
  );
};

const Avatar = ({ name, photoDataUrl }) => (
  <div className="bod-avatar">
    {photoDataUrl ? <img src={photoDataUrl} alt={name} /> : initials(name)}
  </div>
);

const BoardOfDirectors = () => {
  const [, forceRender] = useState(0);
  useEffect(() => subscribeToBoardMembers(() => forceRender((n) => n + 1)), []);

  const topLeadership = boardMembers.filter((m) => m.tier === "leadership");
  const directors = boardMembers.filter((m) => m.tier === "director");
  const members = boardMembers.filter((m) => m.tier === "member");

  return (
    <div>
      <section className="bod-hero">
        <div className="hp-container">
          <p className="bod-breadcrumb">
            <Link to="/">Home</Link> / About / Board of Directors
          </p>
          <h1>Board of Directors</h1>
          <p>
            The experienced educators, professionals and community leaders who guide the
            vision and governance of HIBS.
          </p>
        </div>
      </section>

      <div className="hp-container">
        <div className="bod-leader-grid">
          {topLeadership.map((p) => (
            <div className="bod-leader-card" key={p.id}>
              <div className="bod-leader-photo">
                <Avatar name={p.name} photoDataUrl={p.photoDataUrl} />
              </div>
              <div className="bod-leader-body">
                {p.roleOrBadge && <span className="bod-badge">{p.roleOrBadge}</span>}
                <h3>{p.name}</h3>
                {p.credentials && <p className="bod-credentials">{p.credentials}</p>}
                <p className="bod-bio">{p.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="bod-section">
        <div className="hp-container">
          <div className="bod-section-header">
            <div>
              <p className="hp-section-eyebrow">Directors</p>
              <h2>Directors</h2>
            </div>
          </div>
          <div className="bod-director-grid">
            {directors.map((d) => (
              <div className="bod-director-card" key={d.id}>
                <Avatar name={d.name} photoDataUrl={d.photoDataUrl} />
                <div>
                  <span className="bod-badge">{d.roleOrBadge || "Director"}</span>
                  <h3>{d.name}</h3>
                  {d.credentials && <p className="bod-credentials">{d.credentials}</p>}
                  <p className="bod-bio">{d.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bod-section alt">
        <div className="hp-container">
          <div className="bod-section-header">
            <div>
              <p className="hp-section-eyebrow">Board Members</p>
              <h2>Our Board Members</h2>
            </div>
            <span className="bod-member-count">{members.length} members</span>
          </div>
          <div className="bod-member-grid">
            {members.map((m) => (
              <div className="bod-member-card" key={m.id}>
                <Avatar name={m.name} photoDataUrl={m.photoDataUrl} />
                <h3>{m.name}</h3>
                <span className={`bod-badge ${m.roleOrBadge === "Board Secretary" ? "secretary" : ""}`}>
                  {m.roleOrBadge || "Board Member"}
                </span>
                <MemberBio bio={m.bio} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bod-governance-wrap">
        <div className="hp-container">
          <div className="bod-governance-banner">
            <div>
              <p className="hp-section-eyebrow">Governance</p>
              <h2>Working together for the Stars of HIBS</h2>
            </div>
            <div className="bod-governance-right">
              <p>
                The Board works hand in hand with management, teachers and parents to
                uphold our motto of Excellence, Knowledge and Integrity.
              </p>
              <Link to="/contact-us" className="hp-hero-cta-primary">
                Contact the Board Secretary
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BoardOfDirectors;
