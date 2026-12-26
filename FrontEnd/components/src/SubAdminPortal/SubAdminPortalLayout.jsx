import React from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import "../StudentPortal/StudentPortal.css";
import "../AdminPortal/AdminPortal.css";
import {
  IconDashboard,
  IconStar,
  IconPeople,
  IconHome,
  IconGraduationCap,
  IconLayers,
  IconMegaphone,
  IconUpload,
  IconBell,
  IconLogout,
} from "../AdminPortal/icons";
import { getCurrentSubAdmin } from "./useCurrentSubAdmin";
import { useIdleSession } from "../sessionTimeout/useIdleSession";
import IdleWarningModal from "../sessionTimeout/IdleWarningModal";

const TABS = [
  { to: "home", label: "Dashboard", Icon: IconDashboard },
  { to: "headmaster", label: "Headmaster", Icon: IconStar },
  { to: "students", label: "Students", Icon: IconPeople },
  { to: "parents", label: "Parents", Icon: IconHome },
  { to: "teachers", label: "Teachers", Icon: IconGraduationCap },
  { to: "classes", label: "Classes", Icon: IconLayers },
  { to: "announcements", label: "Announcements", Icon: IconMegaphone },
  { to: "photos", label: "Photos", Icon: IconUpload },
  { to: "events", label: "Events", Icon: IconStar },
  { to: "teaching-staff", label: "Teaching Staff", Icon: IconPeople },
  { to: "board-of-directors", label: "Board of Directors", Icon: IconPeople },
  { to: "admin-staff", label: "Administrative Staff", Icon: IconPeople },
  { to: "alumni", label: "Alumni", Icon: IconPeople },
  { to: "pta", label: "PTA", Icon: IconPeople },
  { to: "visits", label: "Tours & Visits", Icon: IconHome },
];

const initials = (name) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const SubAdminPortalLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const subAdmin = getCurrentSubAdmin();
  const currentTab = TABS.find((t) => location.pathname.endsWith(t.to));

  const { warning, secondsLeft, stayActive, logoutNow } = useIdleSession({
    role: "subadmin",
    accountId: subAdmin?.id,
    enabled: Boolean(subAdmin),
    navigate,
  });

  if (!subAdmin) {
    return (
      <div className="admin-shell">
        <div
          className="admin-main"
          style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <div className="admin-section-card" style={{ maxWidth: 420, margin: "2rem" }}>
            <h2>Access not available</h2>
            <p>
              Either you aren&rsquo;t logged in, or the school office has revoked your sub
              admin access. Contact the School Office if you believe this is a mistake.
            </p>
            <button className="portal-link-btn" onClick={() => navigate("/login/subadmin")}>
              Go to Sub Admin login
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            <span className="admin-bell">
              <IconBell />
            </span>
            <div className="admin-user">
              <span className="admin-user-avatar">{initials(subAdmin.name)}</span>
              <span className="admin-user-name">{subAdmin.name}</span>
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

export default SubAdminPortalLayout;
