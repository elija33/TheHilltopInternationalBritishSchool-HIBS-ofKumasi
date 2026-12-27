import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./StudentPortal.css";
import { currentTerm, subscribeToStudents } from "../AdminPortal/mockData";
import { getCurrentStudent } from "./useCurrentStudent";

const TABS = [
  { to: "home", label: "Home" },
  { to: "grades", label: "My Grades" },
  { to: "attendance", label: "My Attendance" },
  { to: "syllabus", label: "Syllabus" },
  { to: "profile", label: "Profile" },
];

const StudentPortalLayout = () => {
  const navigate = useNavigate();
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToStudents(() => forceRender((n) => n + 1)), []);

  const student = getCurrentStudent();

  // students is now backend-backed and starts out empty until its first
  // fetch resolves — a direct load/refresh of a Student Portal route can
  // render before that happens, so guard here, before anything below
  // touches a property on student. The subscribeToStudents effect above
  // re-renders this once the fetch completes.
  if (!student) {
    return (
      <div className="portal-shell">
        <p className="portal-empty">Loading…</p>
      </div>
    );
  }

  return (
    <div className="portal-shell">
      <div className="portal-header">
        <div>
          <h1>{student.name}</h1>
          <p>
            {student.class} &middot; {currentTerm.label}
          </p>
        </div>
        <button className="portal-logout" onClick={() => navigate("/")}>
          Log out
        </button>
      </div>

      <nav className="portal-tabs">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to}>
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </div>
  );
};

export default StudentPortalLayout;
