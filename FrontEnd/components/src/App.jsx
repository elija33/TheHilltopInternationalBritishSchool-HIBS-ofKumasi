import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import Footer from "./Footer/Footer";
import AppRoutes from "./AppRoutes";
import { getMainPageAnnouncements } from "./Home/announcementsUtils";
import { subscribeToAnnouncements } from "./AdminPortal/announcementsStore";
import hibsLogo from "../image/hibs_logo.jpg";
import "./styles.css";
import ApplicationModal from "./ApplicationModal";
import { getPageTitle } from "./pageTitle";
import EnvironmentBanner from "./EnvironmentBanner";

const App = () => {
  const [showModal, setShowModal] = useState(false);
  const [, forceRender] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => subscribeToAnnouncements(() => forceRender((n) => n + 1)), []);

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location]);

  useEffect(() => {
    document.title = getPageTitle(location.pathname);
  }, [location.pathname]);

  const urgentAnnouncement = getMainPageAnnouncements().find((a) => a.urgent);

  // The "About" / "Admissions" / "Campus Life" nav items are dropdown
  // triggers, not links themselves, so there's no route for NavLink to match
  // against directly — highlight the trigger instead when the current page
  // is one of its own dropdown items.
  const aboutPaths = ["/who", "/board-of-directors", "/teaching-staff", "/pta", "/visiting-hibs"];
  const admissionsPaths = ["/admission-process", "/a-level", "/administrative-staff"];
  const campusLifePaths = ["/housing-and-dining", "/technology-on-campus", "/sports"];

  return (
    <div className="app-shell">
      <EnvironmentBanner />
      <header className="site-header">
        <div className="hp-utility-bar">
          <div className="hp-container">
            <div className="hp-utility-contact">
              <a href="tel:+233322299229">+233 (0) 32 229 9229</a>
              <span>1 Cecilia Agyei-Amoako Road, Kumasi</span>
            </div>
            <div className="hp-utility-links">
              <Link to="/news">News</Link>
              <Link to="/login/student">Students</Link>
              <Link to="/alumni">Alumni</Link>
              <Link to="/login/parent">Parents</Link>
              <Link to="/igcse">IGCSE</Link>
              <div className="hp-portal-login">
                <button type="button">Portal Login &rarr;</button>
                <ul className="hp-portal-login-menu">
                  <li>
                    <Link to="/login/student">Student Login</Link>
                  </li>
                  <li>
                    <Link to="/login/teacher">Teacher Login</Link>
                  </li>
                  <li>
                    <Link to="/login/parent">Parent / Guardian Login</Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {urgentAnnouncement && (
          <div className="hp-urgent-banner">
            <div className="hp-container">
              <span className="hp-urgent-badge">Urgent</span>
              <span className="hp-urgent-message">
                {urgentAnnouncement.body}
              </span>
              <Link to="/news" className="hp-urgent-link">
                Read more
              </Link>
            </div>
          </div>
        )}

        <div className="hp-main-header">
          <div className="hp-container">
            <Link to="/" className="hp-brand">
              <img src={hibsLogo} alt="HIBS logo" className="hp-brand-logo" />
            </Link>

            <nav className="hp-nav">
              <NavLink to="/" end className="hp-nav-link">
                Home
              </NavLink>
              <div className="hp-nav-item">
                <a
                  href="#"
                  className={`hp-nav-link${aboutPaths.includes(location.pathname) ? " active" : ""}`}
                  onClick={(e) => e.preventDefault()}
                >
                  About
                </a>
                <ul className="hp-dropdown">
                  <li>
                    <NavLink to="/who">Who We Are</NavLink>
                  </li>
                  <li>
                    <NavLink to="/board-of-directors">Board of Directors</NavLink>
                  </li>
                  <li>
                    <NavLink to="/teaching-staff">Teaching Staff</NavLink>
                  </li>
                  <li>
                    <NavLink to="/pta">PTA</NavLink>
                  </li>
                  <li>
                    <NavLink to="/visiting-hibs">Visiting HIBS</NavLink>
                  </li>
                </ul>
              </div>
              <div className="hp-nav-item">
                <a
                  href="#"
                  className={`hp-nav-link${admissionsPaths.includes(location.pathname) ? " active" : ""}`}
                  onClick={(e) => e.preventDefault()}
                >
                  Admissions
                </a>
                <ul className="hp-dropdown">
                  <li>
                    <NavLink to="/admission-process">Admission Process</NavLink>
                  </li>
                  <li>
                    <NavLink to="/a-level">A Level</NavLink>
                  </li>
                  <li>
                    <NavLink to="/administrative-staff">Administrative Staff</NavLink>
                  </li>
                </ul>
              </div>
              <div className="hp-nav-item">
                <a
                  href="#"
                  className={`hp-nav-link${campusLifePaths.includes(location.pathname) ? " active" : ""}`}
                  onClick={(e) => e.preventDefault()}
                >
                  Campus Life
                </a>
                <ul className="hp-dropdown">
                  <li>
                    <NavLink to="/housing-and-dining">Housing & Dining</NavLink>
                  </li>
                  <li>
                    <NavLink to="/technology-on-campus">Technology on Campus</NavLink>
                  </li>
                  <li>
                    <NavLink to="/sports">Sports</NavLink>
                  </li>
                </ul>
              </div>
              <NavLink to="/igcse" className="hp-nav-link">
                IGCSE
              </NavLink>
              <NavLink to="/faqs" className="hp-nav-link">
                FAQs
              </NavLink>
              {/* <Link to="/#media" className="hp-nav-link">
                Media
              </Link> */}
              <NavLink to="/contact-us" className="hp-nav-link">
                Contact
              </NavLink>
            </nav>

            <Link to="/apply" className="hp-apply-btn">
              Apply Now
            </Link>
          </div>
        </div>
      </header>

      <AppRoutes />

      <Footer />

      {showModal && (
        <ApplicationModal
          onClose={() => setShowModal(false)}
          onOpenApply={() => navigate("/apply")}
        />
      )}
    </div>
  );
};

export default App;
