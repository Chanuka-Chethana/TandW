"use client";

import React, { useEffect, useState, useRef } from "react";
import { Sparkles, ChevronDown } from "lucide-react";
import HandHeartDrawing from "./HandHeartDrawing";

interface AlmanacCalendarSceneProps {
  isActive?: boolean;
  onExplore?: () => void;
}

const MONTH_NAMES = [
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
  "JANUARY",
  "FEBRUARY",
  "OCTOBER",
  "NOVEMBER",
];

const WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

// Search path dates leading to 26
const SEARCH_STEPS = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26];

export default function AlmanacCalendarScene({
  isActive = true,
  onExplore,
}: AlmanacCalendarSceneProps) {
  // Animation sub-phases:
  // 1: Inscription intro ("THE DAY HAS BEEN CHOSEN")
  // 2: Calendar appears & rapid month / date shuffle
  // 3: Month locks in on NOVEMBER 2026
  // 4: Golden circle starts searching through dates (17 -> 26)
  // 5: Golden pulse shockwave on 26!
  // 6: Everything else fades away & hand heart starts drawing
  // 7: Hand heart fully drawn with date glowing inside
  const [phase, setPhase] = useState<number>(0);
  const [displayedMonth, setDisplayedMonth] = useState<string>("SEPTEMBER");
  const [activeSearchDate, setActiveSearchDate] = useState<number | null>(null);
  const [pulseActive, setPulseActive] = useState<boolean>(false);
  const searchIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleScrollToMemories = () => {
    const target = document.getElementById("moments-we-love") || document.getElementById("order-of-the-day");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (!isActive) {
      setPhase(0);
      setActiveSearchDate(null);
      setPulseActive(false);
      return;
    }

    // Step 1: Inscription appears (at 300ms)
    const t1 = setTimeout(() => setPhase(1), 300);

    // Step 2: Calendar appears & rapid month shuffle (at 1000ms)
    const t2 = setTimeout(() => {
      setPhase(2);

      let shuffleIndex = 0;
      const shuffleInterval = setInterval(() => {
        shuffleIndex = (shuffleIndex + 1) % MONTH_NAMES.length;
        setDisplayedMonth(MONTH_NAMES[shuffleIndex]);
      }, 110);

      // Step 3: Lock in on NOVEMBER 2026 after 1.5s of shuffle (at 2500ms)
      setTimeout(() => {
        clearInterval(shuffleInterval);
        setDisplayedMonth("NOVEMBER");
        setPhase(3);

        // Step 4: Golden circle starts searching through dates (at 3100ms)
        setTimeout(() => {
          setPhase(4);
          let stepIdx = 0;
          setActiveSearchDate(SEARCH_STEPS[0]);

          searchIntervalRef.current = setInterval(() => {
            stepIdx++;
            if (stepIdx < SEARCH_STEPS.length) {
              setActiveSearchDate(SEARCH_STEPS[stepIdx]);
            } else {
              if (searchIntervalRef.current) clearInterval(searchIntervalRef.current);

              // Step 5: Golden pulse on 26! (at ~4500ms)
              setPhase(5);
              setPulseActive(true);

              // Step 6: Surrounding calendar fades away & hand heart starts drawing (at 5200ms)
              setTimeout(() => {
                setPhase(6);

                // Step 7: Drawing completes and final locked glow settles (at 8400ms)
                setTimeout(() => {
                  setPhase(7);
                }, 3200);
              }, 700);
            }
          }, 140);
        }, 600);
      }, 1500);
    }, 1000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (searchIntervalRef.current) clearInterval(searchIntervalRef.current);
    };
  }, [isActive]);

  const handleScrollDown = () => {
    if (onExplore) {
      onExplore();
    } else {
      const target = document.getElementById("order-of-the-day");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollBy({ top: window.innerHeight * 0.9, behavior: "smooth" });
      }
    }
  };

  // November 2026 dates: 1 to 30, starting on Sunday (SU)
  // Generating a clean 35-cell grid (5 rows x 7 cols)
  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <section className="almanac-scene-container" id="almanac-scene">
      {/* Ambient Sri Lankan traditional starry aura & celestial dust (no background circle) */}
      <div className="almanac-celestial-bg" aria-hidden="true">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="almanac-star"
            style={{
              top: `${8 + ((i * 19) % 84)}%`,
              left: `${4 + ((i * 23) % 92)}%`,
              animationDelay: `${(i * 0.35).toFixed(2)}s`,
              transform: `scale(${0.5 + (i % 4) * 0.2})`,
            }}
          />
        ))}
      </div>

      <div className="almanac-stage">
        {/* Top Eyebrow: | THE DAY HAS BEEN CHOSEN (Hidden once final date reveals) */}
        <div
          className={`almanac-header-badge ${phase >= 1 && phase < 6 ? "visible" : "hidden-end"
            }`}
        >

          <span className="almanac-eyebrow-text">THE DAY WE TIED THE KNOT</span>
        </div>

        {/* The Almanac Calendar Card */}
        <div
          className={`almanac-calendar-card ${phase >= 2 ? "visible" : ""} ${phase >= 6 ? "fade-grid" : ""
            } ${phase >= 7 ? "minimal-mode" : ""}`}
        >
          {/* Outer Traditional Almanac Corner Flourishes */}
          <div className="almanac-card-corner top-left" />
          <div className="almanac-card-corner top-right" />
          <div className="almanac-card-corner bottom-left" />
          <div className="almanac-card-corner bottom-right" />

          {/* Month Header Banner */}
          <div className="almanac-month-header">
            <h2 className="almanac-month-title">
              <span className="month-name">{displayedMonth}</span>
              <span className="year-name">2026</span>
            </h2>
            <div className="almanac-litha-glyph" title="Sri Lankan Auspicious Nekatha">
              <Sparkles size={16} />
            </div>
          </div>

          {/* Weekday Labels (SU MO TU WE TH FR SA) */}
          <div className="almanac-weekdays-row">
            {WEEKDAYS.map((wd) => (
              <span key={wd} className="weekday-label">
                {wd}
              </span>
            ))}
          </div>

          {/* Calendar Dates Grid (1 to 30) */}
          <div className="almanac-dates-grid">
            {daysInMonth.map((dayNum) => {
              const isSearchTarget = activeSearchDate === dayNum;
              const isChosenDate = dayNum === 26;
              const isPassed =
                activeSearchDate !== null &&
                SEARCH_STEPS.includes(dayNum) &&
                dayNum < (activeSearchDate ?? 0);

              return (
                <div
                  key={dayNum}
                  className={`date-cell ${isChosenDate ? "chosen-cell" : ""} ${isSearchTarget ? "search-active" : ""
                    } ${isPassed ? "search-passed" : ""}`}
                  id={`date-cell-${dayNum}`}
                >
                  <span className="date-number">{dayNum}</span>

                  {/* Golden Searching Ring */}
                  {isSearchTarget && (
                    <div
                      className={`golden-search-ring ${isChosenDate && pulseActive ? "pulse-shockwave" : ""
                        }`}
                    >
                      <div className="ring-sparkle spark-1" />
                      <div className="ring-sparkle spark-2" />
                    </div>
                  )}

                  {/* Golden Pulse Aura when 26 is locked */}
                  {isChosenDate && pulseActive && (
                    <div className="chosen-shockwave-burst" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Phase 7: Hand Heart with Date Inside */}
        <div className={`almanac-final-reveal ${phase >= 6 ? "visible" : ""}`}>
          {/* Floating Romantic Golden Hearts Cluster */}
          <div className="final-hearts-cluster" aria-hidden="true">
            <span className="floating-heart heart-1">♥</span>
            <span className="floating-heart heart-2">♥</span>
            <span className="floating-heart heart-3">♥</span>
            <span className="floating-heart heart-4">♥</span>
            <span className="floating-heart heart-5">♥</span>
            <span className="floating-heart heart-6">♥</span>
            <span className="floating-heart heart-7">♥</span>
          </div>

          <HandHeartDrawing
            isDrawing={phase >= 6}
            isDrawn={phase >= 7}
            duration={3200}
            onExplore={handleScrollDown}
          />

          {/* Dedicated View Memories Button & Scroll Down Cue */}
          <div className={`almanac-actions-container ${phase >= 7 ? "visible" : ""}`}>
            <button
              type="button"
              className="universal-save-date-btn"
              onClick={handleScrollToMemories}
              id="view-memories-btn"
              aria-label="Jump to wedding photos and memories"
            >
              <span className="btn-glow-shimmer" />

              <span className="btn-text">VIEW MEMORIES</span>
            </button>

            {/* Scroll Down Indicator to How Our Day Unfolded */}
            <button
              type="button"
              className="scroll-down-cue-btn"
              onClick={handleScrollDown}
              aria-label="Scroll down to how our day unfolded"
              title="Scroll down"
            >
              <span className="scroll-down-cue-text">SCROLL DOWN</span>
              <ChevronDown size={20} className="scroll-down-cue-arrow" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
