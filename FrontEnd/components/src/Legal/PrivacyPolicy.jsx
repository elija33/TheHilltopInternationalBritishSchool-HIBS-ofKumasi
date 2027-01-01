import React from "react";
import { Link } from "react-router-dom";
import "../Home/HomePage.css";
import "./Legal.css";

const LAST_UPDATED = "1 January 2027";

const PrivacyPolicy = () => {
  return (
    <div>
      <section className="legal-hero">
        <div className="hp-container">
          <p className="legal-breadcrumb">
            <Link to="/">Home</Link> / Privacy Policy
          </p>
          <h1>Privacy Policy</h1>
          <p className="legal-updated">Last updated: {LAST_UPDATED}</p>
        </div>
      </section>

      <div className="legal-content">
        <div className="legal-notice">
          This page describes, in plain language, what The Hilltop International
          British School (HIBS) of Kumasi actually collects through this website
          and why. It is a good-faith description of our current practices, not a
          substitute for legal advice — the school should have this reviewed
          against Ghana&rsquo;s Data Protection Act, 2012 (Act 843) before treating
          it as final.
        </div>

        <h2>Who we are</h2>
        <p>
          The Hilltop International British School (HIBS) of Kumasi, 1 Cecilia
          Agyei-Amoako Road, Kumasi, Ghana, operates this website and is the
          controller of the personal data described below.
        </p>

        <h2>What we collect</h2>
        <p>We only collect what each part of the site actually needs:</p>
        <ul>
          <li>
            <strong>Contact form</strong> (Contact Us): full name, email, optional
            phone number, your child&rsquo;s name and the class you&rsquo;re
            asking about, and your message.
          </li>
          <li>
            <strong>Tours &amp; Open Days booking</strong>: full name, email,
            optional phone number, your preferred visit date and time, and any
            message.
          </li>
          <li>
            <strong>Parent account / application</strong> (Apply): your name,
            relationship to the child, phone number, email, and a password for
            your account.
          </li>
          <li>
            <strong>Student, Parent, Teacher and staff portals</strong>: academic
            records, attendance, grades, syllabus and (for staff) payroll
            information, entered and managed by school administration for
            running the school — not collected through a public form.
          </li>
        </ul>
        <p>
          We don&rsquo;t ask for anything beyond this. We don&rsquo;t collect
          payment card details through this website.
        </p>

        <h2>Why we collect it</h2>
        <p>
          To respond to enquiries, arrange school visits, process admissions
          applications, and operate the academic and administrative systems used
          by enrolled students, their parents/guardians, and staff.
        </p>

        <h2>Our legal basis</h2>
        <p>
          We process this information under Ghana&rsquo;s Data Protection Act,
          2012 (Act 843): with your consent where you submit a form on this site,
          and where necessary to take steps at your request before entering an
          enrollment arrangement, or to meet our obligations once your child is
          enrolled.
        </p>

        <h2>Children&rsquo;s information</h2>
        <p>
          Most of our students are minors. Information about a prospective or
          enrolled student is provided and consented to by their parent or legal
          guardian, who remains the account holder for the Parent Portal and for
          any application submitted on the child&rsquo;s behalf.
        </p>

        <h2>How your information is stored</h2>
        <p>
          Application, admissions, and portal data is stored in our backend
          database. Portal sessions use your browser&rsquo;s local storage only
          to keep you signed in — see our{" "}
          <Link to="/cookie-policy">Cookie Policy</Link> for details. We don&rsquo;t
          sell or rent personal information to anyone.
        </p>

        <h2>Third parties</h2>
        <p>We use a small number of third-party services to run this site:</p>
        <ul>
          <li>
            <strong>Google Fonts</strong> — loading this site&rsquo;s typeface
            involves a request to Google&rsquo;s servers, which may log your IP
            address under Google&rsquo;s own privacy policy.
          </li>
          <li>
            <strong>Railway</strong> — our hosting provider, which runs the
            servers and database behind this site and the portals.
          </li>
        </ul>
        <p>We don&rsquo;t use any advertising or analytics trackers.</p>

        <h2>How long we keep it</h2>
        <p>
          We keep admissions and enquiry information for as long as it&rsquo;s
          needed for the admissions process, or as required by law, and then
          remove it. <em>(The school should confirm and refine specific retention
          periods for each record type.)</em>
        </p>

        <h2>Your rights</h2>
        <p>Under Ghana&rsquo;s Data Protection Act, you can ask us to:</p>
        <ul>
          <li>Confirm what personal data we hold about you and access a copy.</li>
          <li>Correct inaccurate or incomplete information.</li>
          <li>Delete information we no longer have a valid reason to keep.</li>
          <li>Object to how we&rsquo;re using your information.</li>
        </ul>
        <p>
          You can also complain to Ghana&rsquo;s Data Protection Commission if you
          believe we&rsquo;ve mishandled your information.
        </p>

        <h2>Security</h2>
        <p>
          We take reasonable steps to protect personal data submitted through
          this site. No method of storage or transmission is completely secure,
          so we can&rsquo;t guarantee absolute security.
        </p>

        <h2>Images on this site</h2>
        <p>All photographs on this website are the school&rsquo;s own.</p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this page from time to time. The &ldquo;Last
          updated&rdquo; date above will always reflect the latest version.
        </p>

        <h2>Contact us</h2>
        <p>
          Questions about this policy or your information? Call or WhatsApp us at{" "}
          <a href="tel:+233322299229">+233 (0) 32 229 9229</a>.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
