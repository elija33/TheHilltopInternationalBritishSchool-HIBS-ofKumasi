import React from "react";
import { Link } from "react-router-dom";
import "../Home/HomePage.css";
import "./Legal.css";

const LAST_UPDATED = "1 January 2027";

const CookiePolicy = () => {
  return (
    <div>
      <section className="legal-hero">
        <div className="hp-container">
          <p className="legal-breadcrumb">
            <Link to="/">Home</Link> / Cookie Policy
          </p>
          <h1>Cookie Policy</h1>
          <p className="legal-updated">Last updated: {LAST_UPDATED}</p>
        </div>
      </section>

      <div className="legal-content">
        <div className="legal-notice">
          The short version: this site doesn&rsquo;t use cookies, and there&rsquo;s
          no tracking or advertising happening here.
        </div>

        <h2>We don&rsquo;t set cookies</h2>
        <p>
          This website does not use cookies for tracking, advertising, or
          analytics. We checked — there is no analytics service, advertising
          pixel, or tracking script anywhere on this site.
        </p>

        <h2>What we do use: local storage</h2>
        <p>
          The Student, Parent, Teacher, and administrative portals use your
          browser&rsquo;s local storage — not cookies — to keep you signed in
          between page visits, so you don&rsquo;t have to log in again every
          time. This information stays on your own device, isn&rsquo;t sent to
          any third party, and isn&rsquo;t used to track you across other
          websites. Logging out, or clearing your browser&rsquo;s site data,
          removes it.
        </p>

        <h2>One third-party request: Google Fonts</h2>
        <p>
          This site loads its typeface from Google Fonts. That means your
          browser makes a request to Google&rsquo;s servers when you visit,
          which may log your IP address under{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google&rsquo;s own privacy policy
          </a>
          . This is the only third-party request this site makes.
        </p>

        <h2>If this changes</h2>
        <p>
          If we ever add analytics, advertising, or any other cookie-based
          service, we&rsquo;ll update this page and add a consent option where
          required by law before doing so.
        </p>

        <h2>Questions</h2>
        <p>
          See our <Link to="/privacy-policy">Privacy Policy</Link> for more on
          how we handle personal information, or call/WhatsApp us at{" "}
          <a href="tel:+233322299229">+233 (0) 32 229 9229</a>.
        </p>
      </div>
    </div>
  );
};

export default CookiePolicy;
