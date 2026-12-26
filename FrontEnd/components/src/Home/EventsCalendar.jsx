import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { events, subscribeToEvents } from "../AdminPortal/eventsStore";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ACCREDITATIONS = [
  "Cambridge Assessment",
  "Global School Alliance",
  "Green Schools",
  "British Council",
  "BC Partner School",
];

const EventsCalendar = () => {
  const [, forceRender] = useState(0);
  useEffect(() => subscribeToEvents(() => forceRender((n) => n + 1)), []);

  const today = new Date().toISOString().split("T")[0];
  const upcoming = events
    .filter((e) => e.eventDate >= today)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
    .slice(0, 3);

  return (
    <>
      <section className="hp-events-section">
        <div className="hp-container">
          <div className="hp-events-header">
            <div>
              <p className="hp-section-eyebrow on-dark">Calendar</p>
              <h2>Upcoming events</h2>
            </div>
            <Link to="/calendar" className="hp-events-view-all">
              Full calendar &rarr;
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <p style={{ color: "#fff" }}>No upcoming events are scheduled right now.</p>
          ) : (
            <div className="hp-events-grid">
              {upcoming.map((e) => {
                const d = new Date(`${e.eventDate}T00:00:00`);
                return (
                  <div className="hp-event-card" key={e.id}>
                    <div className="hp-event-date">
                      <span className="day">{String(d.getDate()).padStart(2, "0")}</span>
                      <span className="month">{MONTHS[d.getMonth()]}</span>
                    </div>
                    <div>
                      <h3>{e.title}</h3>
                      <p>
                        {e.location ? `${e.location} · ` : ""}
                        {e.timeLabel}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="hp-accreditation-strip">
        <div className="hp-container">
          <p>Accredited &amp; affiliated with</p>
          <div className="hp-accreditation-badges">
            {ACCREDITATIONS.map((a) => (
              <span key={a}>{a}</span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default EventsCalendar;
