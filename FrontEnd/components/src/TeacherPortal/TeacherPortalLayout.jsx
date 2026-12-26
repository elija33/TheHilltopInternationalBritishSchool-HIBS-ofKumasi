import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "../StudentPortal/StudentPortal.css";
import { currentTerm } from "./mockData";
import { getCurrentTeacher } from "./useCurrentTeacher";
import { fullName, roleBadges, subscribeToTeachers } from "../AdminPortal/teacherData";
import { useIdleSession } from "../sessionTimeout/useIdleSession";
import IdleWarningModal from "../sessionTimeout/IdleWarningModal";

const BASE_TABS = [
  { to: "home", label: "Home" },
  { to: "classes", label: "My Classes" },
  { to: "attendance", label: "Attendance" },
  { to: "grades", label: "Grades" },
  { to: "syllabus", label: "Syllabus" },
  { to: "payroll", label: "Payroll" },
];

const TeacherPortalLayout = () => {
  const navigate = useNavigate();
  const [, forceRender] = useState(0);

  // An Admin editing this teacher's assignments in another tab mutates the
  // same localStorage-backed teacherRecords, but this tab's copy of that
  // array only updates on the "storage" event — without this, an
  // already-open Teacher Portal tab would keep showing stale assignments
  // until manually reloaded.
  useEffect(() => subscribeToTeachers(() => forceRender((n) => n + 1)), []);

  const teacher = getCurrentTeacher();

  const { warning, secondsLeft, stayActive, logoutNow } = useIdleSession({
    role: "teacher",
    accountId: teacher?.id,
    enabled: Boolean(teacher),
    navigate,
  });

  // teacherRecords is now backend-backed and starts out empty until its
  // first fetch resolves — a direct load/refresh of a Teacher Portal route
  // can render before that happens, so guard here, before anything below
  // touches a property on teacher. The subscribeToTeachers effect above
  // re-renders this once the fetch completes.
  if (!teacher) {
    return (
      <div className="portal-shell">
        <p className="portal-empty">Loading…</p>
      </div>
    );
  }

  const badges = roleBadges(teacher);

  // Attendance is a class-teacher-only capability — a subject-only teacher
  // sees Home, My Classes, Grades and Syllabus, with no Attendance tab.
  const isClassTeacher = Boolean(teacher.classTeacherOf);
  const TABS = isClassTeacher
    ? BASE_TABS
    : BASE_TABS.filter((tab) => tab.to !== "attendance");

  return (
    <div className="portal-shell">
      <IdleWarningModal
        open={warning}
        secondsLeft={secondsLeft}
        onStay={stayActive}
        onLogoutNow={logoutNow}
      />
      <div className="portal-header">
        <div>
          <h1>{fullName(teacher)}</h1>
          <p>
            {badges.length > 0 ? badges.join(" · ") : "No assignments yet"} &middot;{" "}
            {currentTerm.label}
          </p>
        </div>
        <button className="portal-logout" onClick={logoutNow}>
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

      <Outlet context={{ teacher }} />
    </div>
  );
};

export default TeacherPortalLayout;
