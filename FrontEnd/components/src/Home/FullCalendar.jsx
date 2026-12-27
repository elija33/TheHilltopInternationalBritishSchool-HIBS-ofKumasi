import React, { useEffect, useMemo, useState } from "react";
import "./HomePage.css";
import "./FullCalendar.css";
import { events, subscribeToEvents } from "../AdminPortal/eventsStore";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toKey = (year, month, day) => {
  const d = new Date(year, month, day);
  return d.toISOString().split("T")[0];
};

// Builds a 6-row x 7-column grid of dates covering the whole month, padded
// with the trailing days of the previous/next month so every week is full.
const buildGrid = (year, month) => {
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push(d);
  }
  return cells;
};

const FullCalendar = () => {
  const [, forceRender] = useState(0);
  useEffect(() => subscribeToEvents(() => forceRender((n) => n + 1)), []);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(toKey(today.getFullYear(), today.getMonth(), today.getDate()));

  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      if (!map[e.eventDate]) map[e.eventDate] = [];
      map[e.eventDate].push(e);
    });
    return map;
  }, [events.length]);

  const grid = useMemo(() => buildGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const todayKey = toKey(today.getFullYear(), today.getMonth(), today.getDate());

  const goToPrevMonth = () => {
    const prev = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth());
  };
  const goToNextMonth = () => {
    const next = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };
  const goToToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedKey(todayKey);
  };

  const selectedEvents = (eventsByDate[selectedKey] || []).sort((a, b) => a.timeLabel.localeCompare(b.timeLabel));

  return (
    <section className="hp-news-section">
      <div className="hp-container">
        <div className="hp-news-header">
          <div>
            <p className="hp-news-eyebrow">Calendar</p>
            <h2>Full calendar</h2>
          </div>
        </div>

        <div className="fc-nav">
          <button type="button" className="fc-nav-btn" onClick={goToPrevMonth} aria-label="Previous month">
            &larr;
          </button>
          <h3 className="fc-month-title">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h3>
          <button type="button" className="fc-nav-btn" onClick={goToNextMonth} aria-label="Next month">
            &rarr;
          </button>
          <button type="button" className="fc-today-btn" onClick={goToToday}>
            Today
          </button>
        </div>

        <div className="fc-weekday-row">
          {WEEKDAY_LABELS.map((w) => (
            <div key={w} className="fc-weekday">
              {w}
            </div>
          ))}
        </div>

        <div className="fc-grid">
          {grid.map((d) => {
            const key = toKey(d.getFullYear(), d.getMonth(), d.getDate());
            const inMonth = d.getMonth() === viewMonth;
            const dayEvents = eventsByDate[key] || [];
            const isToday = key === todayKey;
            const isSelected = key === selectedKey;
            return (
              <button
                type="button"
                key={key}
                className={[
                  "fc-cell",
                  inMonth ? "" : "fc-cell-muted",
                  isToday ? "fc-cell-today" : "",
                  isSelected ? "fc-cell-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => setSelectedKey(key)}
              >
                <span className="fc-cell-day">{d.getDate()}</span>
                {dayEvents.length > 0 && (
                  <span className="fc-cell-events">
                    {dayEvents.slice(0, 2).map((e) => (
                      <span key={e.id} className="fc-cell-event-title">
                        {e.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="fc-cell-event-more">+{dayEvents.length - 2} more</span>
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="fc-detail">
          <h3>
            {new Date(`${selectedKey}T00:00:00`).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </h3>
          {selectedEvents.length === 0 ? (
            <p className="hp-news-empty">No events scheduled for this day.</p>
          ) : (
            selectedEvents.map((e) => (
              <div key={e.id} className="fc-detail-event">
                <h4>{e.title}</h4>
                <p className="fc-detail-meta">
                  {e.timeLabel}
                  {e.location ? ` · ${e.location}` : ""}
                </p>
                {e.description && <p className="fc-detail-desc">{e.description}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default FullCalendar;
