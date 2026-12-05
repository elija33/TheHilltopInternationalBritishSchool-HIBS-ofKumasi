import React from "react";

// Shows which non-production environment a build was made for, so testers
// never mistake a Development or UAT build for the live site. Reads the
// VITE_APP_ENV value baked in at build time (see .env.development/.env.uat/
// .env.production and the build:* npm scripts) and renders nothing at all
// once that value is "production" — or unset, so a plain `vite build` with
// no env file still behaves like production always has.
const ENV_LABELS = {
  development: { label: "Development", color: "#6b7280" },
  uat: { label: "UAT", color: "#b45309" },
};

const EnvironmentBanner = () => {
  const env = import.meta.env.VITE_APP_ENV;
  const config = ENV_LABELS[env];
  if (!config) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: config.color,
        color: "#fff",
        textAlign: "center",
        fontSize: "0.78rem",
        fontWeight: 700,
        letterSpacing: "0.04em",
        padding: "0.3rem 0",
        textTransform: "uppercase",
      }}
    >
      {config.label} build &mdash; not the live site
    </div>
  );
};

export default EnvironmentBanner;
