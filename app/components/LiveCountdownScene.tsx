"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

const WEDDING_TIME_ZONE = "Asia/Colombo";
const WEDDING_DATE_STR = "2026-11-26";
const WEDDING_TIME_STR = "09:00:00";
const WEDDING_START_MS = new Date("2026-11-26T09:00:00+05:30").getTime();

function getElapsedSinceWedding(): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  // Use Temporal when natively available for DST/timezone-safe elapsed differentials
  const TemporalApi = (globalThis as unknown as { Temporal?: any }).Temporal;
  if (TemporalApi?.Now?.zonedDateTimeISO && TemporalApi?.PlainDate?.from) {
    try {
      const now = TemporalApi.Now.zonedDateTimeISO(WEDDING_TIME_ZONE);
      const start = TemporalApi.PlainDate.from(WEDDING_DATE_STR)
        .toPlainDateTime(WEDDING_TIME_STR)
        .toZonedDateTime(WEDDING_TIME_ZONE);
      const duration = now.since(start, {
        largestUnit: "day",
        smallestUnit: "second",
      });
      if (duration.sign >= 0) {
        return {
          days: duration.days,
          hours: duration.hours,
          minutes: duration.minutes,
          seconds: duration.seconds,
        };
      }
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    } catch {
      // Fall through to standard calculation if Temporal throws
    }
  }

  const diff = Math.max(0, Date.now() - WEDDING_START_MS);
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function LiveCountdownScene() {
  const [mounted, setMounted] = useState(false);
  const [elapsed, setElapsed] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    setMounted(true);
    const updateElapsed = () => {
      setElapsed(getElapsedSinceWedding());
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleScrollToNext = () => {
    const el = document.getElementById("destination-scene");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const units = [
    { label: "DAYS", value: elapsed.days },
    { label: "HOURS", value: elapsed.hours },
    { label: "MINUTES", value: elapsed.minutes },
    { label: "SECONDS", value: elapsed.seconds },
  ];

  return (
    <section
      className="live-countdown-scene"
      id="countdown-section"
      aria-label="Time Married Since Wedding"
    >
      {/* Background Starry Dust */}
      <div className="countdown-celestial-bg" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="countdown-star"
            style={{
              top: `${(i * 31) % 92 + 4}%`,
              left: `${(i * 53) % 94 + 3}%`,
              animationDelay: `${(i * 0.4).toFixed(2)}s`,
              animationDuration: `${3 + (i % 3)}s`,
            }}
          />
        ))}
      </div>

      <div className="countdown-content-wrapper">
        <header className="countdown-header">

          <h2 className="countdown-title">HAPPILY MARRIED SINCE</h2>
          <p className="countdown-subtitle">
            Thursday, 26 November 2026 · 9:00 AM
          </p>
        </header>

        {/* 4 Live Cards */}
        <div className="countdown-grid">
          {units.map(({ label, value }) => (
            <div className="countdown-card" key={label}>
              <div className="countdown-card-inner">
                <span
                  className="countdown-number"
                  suppressHydrationWarning
                >
                  {mounted ? String(value).padStart(2, "0") : "--"}
                </span>
                <span className="countdown-label">{label}</span>
              </div>
              <div className="countdown-card-glow" />
            </div>
          ))}
        </div>

        {/* Scroll Down Indicator */}
        <div className="countdown-scroll-cue-wrap">
          <button
            type="button"
            className="scroll-down-cue-btn"
            onClick={handleScrollToNext}
            aria-label="Scroll down to venue memories"
            title="Scroll down"
          >
            <span className="scroll-down-cue-text">SCROLL DOWN</span>
            <ChevronDown size={20} className="scroll-down-cue-arrow" />
          </button>
        </div>
      </div>
    </section >
  );
}
