import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import "../StudentPortal/StudentPortal.css";
import "./AdminPortal.css";
import { admin } from "./mockData";
import { contactMessages, subscribeToContactMessages } from "./contactMessages";
import { useIdleSession } from "../sessionTimeout/useIdleSession";
import IdleWarningModal from "../sessionTimeout/IdleWarningModal";
import {
  IconDashboard,
  IconPeople,
  IconGraduationCap,
  IconHome,
  IconStar,
  IconEdit,
  IconUpload,
  IconMegaphone,
  IconGear,
  IconShield,
  IconBell,
  IconLayers,
  IconCash,
  IconLogout,
} from "./icons";

const TABS = [
  { to: "home", label: "Dashboard", Icon: IconDashboard },
  { to: "applications", label: "Applications", Icon: IconEdit },
  { to: "students", label: "Students", Icon: IconPeople },
  { to: "teachers", label: "Teachers", Icon: IconGraduationCap },
  { to: "parents", label: "Parents", Icon: IconHome },
  { to: "sub-admins", label: "Sub Admin", Icon: IconShield },
  { to: "accountants", label: "Accountants", Icon: IconCash },
  { to: "headmaster-approvals", label: "Headmaster Approvals", Icon: IconStar },
  { to: "events", label: "Events", Icon: IconStar },
  { to: "corrections", label: "Grade Corrections", Icon: IconEdit },
  { to: "publishing", label: "Publishing", Icon: IconUpload },
  { to: "announcements", label: "Announcements", Icon: IconMegaphone },
  { to: "carousel", label: "Carousel", Icon: IconLayers },
  { to: "photos", label: "Photos", Icon: IconUpload },
  { to: "teaching-staff", label: "Teaching Staff", Icon: IconPeople },
  { to: "board-of-directors", label: "Board of Directors", Icon: IconPeople },
  { to: "admin-staff", label: "Administrative Staff", Icon: IconPeople },
  { to: "alumni", label: "Alumni", Icon: IconPeople },
  { to: "boarding-checklist", label: "Boarding Checklist", Icon: IconHome },
  { to: "pta", label: "PTA", Icon: IconPeople },
  { to: "messages", label: "Messages", Icon: IconBell },
  { to: "visits", label: "Tours & Visits", Icon: IconHome },
  { to: "settings", label: "Settings", Icon: IconGear },
];

const initials = (name) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const AdminPortalLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentTab = TABS.find((t) => location.pathname.endsWith(t.to));
  const [, forceRender] = useState(0);

  useEffect(() => subscribeToContactMessages(() => forceRender((n) => n + 1)), []);

  // There's only ever one "School Office" admin account in this demo (no
  // login creates a per-admin id), so a fixed accountId is enough to key
  // the simulated session on — see sessionTimeout/sessionStore.js.
  const { warning, secondsLeft, stayActive, logoutNow } = useIdleSession({
    role: "admin",
    accountId: "school-office",
    enabled: true,
    navigate,
  });

  return (
    <div className="admin-shell">
      <IdleWarningModal
        open={warning}
        secondsLeft={secondsLeft}
        onStay={stayActive}
        onLogoutNow={logoutNow}
      />
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">The Hilltop International British School</div>

        <nav className="admin-sidebar-nav">
          {TABS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `admin-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <button className="admin-sidebar-logout" onClick={logoutNow}>
          <IconLogout />
          Log Out
        </button>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <h1>{currentTab ? currentTab.label : "Dashboard"}</h1>
          <div className="admin-topbar-actions">
            <span
              className="admin-bell"
              onClick={() => navigate("messages")}
              style={{ cursor: "pointer" }}
            >
              <IconBell />
              {contactMessages.some((m) => !m.read) && <span className="admin-bell-dot" />}
            </span>
            <div className="admin-user">
              <span className="admin-user-avatar">{initials(admin.name)}</span>
              <span className="admin-user-name">{admin.name}</span>
            </div>
            <button className="admin-logout-btn" onClick={logoutNow}>
              Log out
            </button>
          </div>
        </div>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminPortalLayout;
