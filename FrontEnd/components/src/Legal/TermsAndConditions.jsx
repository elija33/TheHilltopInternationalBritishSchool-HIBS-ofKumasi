import React from "react";
import { Link } from "react-router-dom";
import "../Home/HomePage.css";
import "./Legal.css";

const LAST_UPDATED = "1 January 2027";

const TermsAndConditions = () => {
  return (
    <div>
      <section className="legal-hero">
        <div className="hp-container">
          <p className="legal-breadcrumb">
            <Link to="/">Home</Link> / Terms &amp; Conditions
          </p>
          <h1>Terms &amp; Conditions</h1>
          <p className="legal-updated">Last updated: {LAST_UPDATED}</p>
        </div>
      </section>

      <div className="legal-content">
        <div className="legal-notice">
          This is a good-faith description of the terms for using this website,
          not a substitute for legal advice — the school should have it reviewed
          against applicable Ghanaian law before treating it as final.
        </div>

        <h2>Acceptance of these terms</h2>
        <p>
          By using this website — browsing its public pages, submitting a form,
          or signing in to a portal — you agree to these terms. If you
          don&rsquo;t agree, please don&rsquo;t use the site.
        </p>

        <h2>Who this site is for</h2>
        <p>
          This site is for prospective and current HIBS families, staff, and
          members of the public looking for information about the school. The
          Student, Parent, Teacher and administrative portals are restricted to
          the people they&rsquo;re issued to.
        </p>

        <h2>Accounts</h2>
        <p>
          If you create a parent account or are given portal access, you&rsquo;re
          responsible for keeping your login details confidential and for
          activity under your account. Let us know straight away if you think
          your account has been accessed without your permission.
        </p>

        <h2>Admissions applications</h2>
        <p>
          Submitting an application or enquiry through this site doesn&rsquo;t
          guarantee a place at the school. Admissions decisions are at the
          school&rsquo;s discretion and follow our own admissions process.
        </p>

        <h2>Acceptable use</h2>
        <p>When using this site, you agree not to:</p>
        <ul>
          <li>Attempt to access portal data that isn&rsquo;t yours.</li>
          <li>Use the site to submit false or misleading information.</li>
          <li>Interfere with the site&rsquo;s normal operation.</li>
        </ul>

        <h2>Content and images</h2>
        <p>
          The text, photographs, and branding on this site belong to HIBS. You
          may view and share pages for personal, non-commercial use, but
          please don&rsquo;t reuse our photographs or content elsewhere without
          asking us first.
        </p>

        <h2>Links to other sites</h2>
        <p>
          This site links out to services like WhatsApp and Google Maps for
          your convenience. We don&rsquo;t control those sites and aren&rsquo;t
          responsible for their content or how they handle your information.
        </p>

        <h2>No guarantee</h2>
        <p>
          We try to keep this site accurate and available, but information
          (fees, dates, policies) can change, and we don&rsquo;t guarantee the
          site will always be free of errors or uninterrupted.
        </p>

        <h2>Governing law</h2>
        <p>These terms are governed by the laws of Ghana.</p>

        <h2>Changes to these terms</h2>
        <p>
          We may update these terms from time to time. The &ldquo;Last
          updated&rdquo; date above will always reflect the latest version.
        </p>

        <h2>Contact us</h2>
        <p>
          Questions about these terms? Call or WhatsApp us at{" "}
          <a href="tel:+233322299229">+233 (0) 32 229 9229</a>.
        </p>
      </div>
    </div>
  );
};

export default TermsAndConditions;
