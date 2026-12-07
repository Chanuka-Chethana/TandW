"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Heart,
  ChevronDown,
  Send,
  Edit3,
  X,
  Feather,
} from "lucide-react";

interface GuestWish {
  id: string;
  guest: string;
  status: "attending" | "declining";
  message: string;
  createdAt: string;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  opacity: number;
  type: "petal" | "sparkle";
}

export default function WillYouJoinUsScene() {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [attendanceRole, setAttendanceRole] = useState<"attending" | "declining">("attending");
  const [guestName, setGuestName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [rsvpId, setRsvpId] = useState<string | null>(null);
  const [wishes, setWishes] = useState<GuestWish[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const fetchWishes = useCallback(() => {
    fetch(`/api/rsvp?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.rsvps)) {
          const withMessages = data.rsvps.filter(
            (item: GuestWish) => item.message && item.message.trim().length > 0
          );
          setWishes(withMessages);
        }
      })
      .catch(() => {
        // Silent fallback if offline or DB unavailable
      });
  }, []);

  // Load saved local guest note and existing public wishes on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("tw_wedding_rsvp");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.id) setRsvpId(parsed.id);
        if (parsed.attendance === "attending" || parsed.attendance === "declining") {
          setAttendanceRole(parsed.attendance);
        }
        if (parsed.guest) setGuestName(parsed.guest);
        if (parsed.message) setWishMessage(parsed.message);
      }
    } catch {
      // Ignore localStorage errors
    }

    fetchWishes();
  }, [fetchWishes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedMessage = wishMessage.trim();
    if (!trimmedName || !trimmedMessage || isSaving) return;

    setIsSaving(true);

    const payload: {
      id?: string;
      attendance: "attending" | "declining";
      guest: string;
      guestCount: number;
      message: string;
      timestamp: string;
    } = {
      id: rsvpId || undefined,
      attendance: attendanceRole,
      guest: trimmedName,
      guestCount: attendanceRole === "attending" ? 1 : 0,
      message: trimmedMessage,
      timestamp: new Date().toISOString(),
    };

    try {
      localStorage.setItem("tw_wedding_rsvp", JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rsvpId || undefined,
          guest: trimmedName,
          status: attendanceRole,
          guestCount: attendanceRole === "attending" ? 1 : 0,
          message: trimmedMessage,
        }),
      });
      const data = await res.json();
      if (data?.rsvp?.id) {
        setRsvpId(data.rsvp.id);
        payload.id = data.rsvp.id;
        try {
          localStorage.setItem("tw_wedding_rsvp", JSON.stringify(payload));
        } catch {
          // Ignore
        }
      }
      fetchWishes();
    } catch {
      // Keep confirmation UX smooth even offline
    } finally {
      setIsSaving(false);
      setIsComposerOpen(false);
      setIsSubmitted(true);
    }
  };

  const handleScrollToMoments = () => {
    const el = document.getElementById("moments-we-love") || document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Floating Petals & Stardust Particle System
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const petalColors = [
      "rgba(255, 215, 0, 0.75)",
      "rgba(255, 235, 170, 0.85)",
      "rgba(244, 210, 205, 0.8)",
      "rgba(255, 248, 230, 0.9)",
      "rgba(218, 165, 32, 0.7)",
    ];

    const particleCount = isSubmitted ? 36 : 18;
    const particles: Petal[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 8 + 4,
        speedY: Math.random() * 0.85 + 0.35,
        speedX: Math.sin(Math.random() * Math.PI) * 0.6,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 1.5,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        opacity: Math.random() * 0.6 + 0.3,
        type: Math.random() > 0.4 ? "petal" : "sparkle",
      });
    }

    let animationTime = 0;

    const render = () => {
      animationTime += 0.015;
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += Math.sin(animationTime + p.rotation) * 0.6;
        p.rotation += p.rotationSpeed;

        if (p.y > height + 20) {
          p.y = -15;
          p.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;

        if (p.type === "petal") {
          ctx.beginPath();
          ctx.fillStyle = p.color;
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.5, p.size * 0.8, p.size * 0.5, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.5, -p.size * 0.8, -p.size * 0.5, 0, -p.size);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.fillStyle = p.color;
          const s = p.size * 0.6;
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
        }

        ctx.restore();
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isSubmitted]);

  return (
    <section className="join-us-scene" id="will-you-join-us" aria-label="Thank You and Wedding Guestbook">
      <div className="join-us-ambient-glow" aria-hidden="true" />
      <canvas ref={canvasRef} className="join-us-petals-canvas" aria-hidden="true" />

      <div className="join-us-container">
        {/* Header */}
        <header className="join-us-header">
          <p className="join-us-eyebrow">FROM OUR HEARTS TO YOURS</p>
          <h2 className="join-us-title">THANK YOU</h2>
          <p className="join-us-subtitle">
            Thank you for celebrating with us, for your prayers, and for every kind wish shared on our wedding day.
          </p>
        </header>

        {/* Action Prompt (Closed Composer & Not Yet Submitted) */}
        {!isComposerOpen && !isSubmitted && (
          <div className="keepsake-guestbook-cta-wrap">
            <button
              type="button"
              className="keepsake-open-guestbook-btn"
              onClick={() => setIsComposerOpen(true)}
            >
              <Feather size={16} aria-hidden="true" />
              <span>Write a Wish or Memory</span>
            </button>
          </div>
        )}

        {/* Stationery Guestbook Form */}
        {isComposerOpen && !isSubmitted && (
          <div className="join-us-letter-frame">
            <button
              type="button"
              className="join-us-letter-close-btn"
              onClick={() => setIsComposerOpen(false)}
              aria-label="Close guestbook note"
            >
              <X size={17} />
            </button>

            <div className="join-us-letter-fold-shadow" aria-hidden="true" />

            <div className="join-us-letter-head">
              <div className="join-us-letter-seal-mini" aria-hidden="true">
                <Heart size={20} fill="currentColor" />
              </div>

              <span className="join-us-letter-badge">WEDDING GUESTBOOK</span>
              <h3 className="join-us-letter-title">SHARE A BLESSING OR MEMORY</h3>
              <p className="join-us-letter-lead">
                Leave a short note for Thushara &amp; Wadusha to keep in their wedding album.
              </p>
            </div>

            <form className="join-us-form" onSubmit={handleSubmit}>
              <div className="join-us-field">
                <label className="join-us-field-label" htmlFor="rsvp-guest-name">
                  <span>Your Name</span>
                  <span className="req" aria-hidden="true">*</span>
                </label>
                <input
                  id="rsvp-guest-name"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Sunil Perera or The Perera Family"
                  className="join-us-input"
                  autoComplete="name"
                  autoFocus
                />
              </div>

              <div className="join-us-field">
                <span className="join-us-field-label" id="guest-role-label">
                  How You Celebrated
                </span>
                <div className="join-us-guest-pills" role="radiogroup" aria-labelledby="guest-role-label">
                  <button
                    type="button"
                    className={`join-us-guest-pill ${attendanceRole === "attending" ? "active" : ""}`}
                    onClick={() => setAttendanceRole("attending")}
                    role="radio"
                    aria-checked={attendanceRole === "attending"}
                  >
                    Celebrated With You
                  </button>
                  <button
                    type="button"
                    className={`join-us-guest-pill ${attendanceRole === "declining" ? "active" : ""}`}
                    onClick={() => setAttendanceRole("declining")}
                    role="radio"
                    aria-checked={attendanceRole === "declining"}
                  >
                    Sent Love From Afar
                  </button>
                </div>
              </div>

              <div className="join-us-field">
                <label className="join-us-field-label" htmlFor="rsvp-wish-message">
                  <span>Your Blessing or Memory</span>
                  <span className="req" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="rsvp-wish-message"
                  required
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Write a warm wish or a favorite moment from the wedding..."
                  rows={3}
                  className="join-us-textarea"
                />
              </div>

              <div className="join-us-form-actions">
                <button
                  type="submit"
                  className="join-us-submit-btn"
                  disabled={isSaving}
                >
                  <span>{isSaving ? "Saving..." : "Add to Guestbook"}</span>
                  <Send size={16} aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Confirmation Card */}
        {isSubmitted && (
          <div className="join-us-confirm-frame" role="status" aria-live="polite">
            <div className="join-us-confirm-seal" aria-hidden="true">
              <Heart size={28} fill="currentColor" />
            </div>

            <span className="join-us-confirm-badge">✦ SAVED TO OUR KEEPSAKE ✦</span>
            <h3 className="join-us-confirm-title">THANK YOU FOR YOUR BLESSING</h3>
            <p className="join-us-confirm-name">Dearest {guestName},</p>
            <p className="join-us-confirm-summary">
              Your words mean a great deal to us and will stay in our wedding memories.
              {wishMessage && <i> &ldquo;{wishMessage}&rdquo;</i>}
            </p>

            <div className="join-us-confirm-actions">
              <button
                type="button"
                className="join-us-action-pill primary"
                onClick={handleScrollToMoments}
              >
                <span>View Wedding Photos</span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            </div>

            <div>
              <button
                type="button"
                className="join-us-edit-link"
                onClick={() => {
                  setIsSubmitted(false);
                  setIsComposerOpen(true);
                }}
              >
                <Edit3 size={14} style={{ display: "inline", marginRight: "5px" }} aria-hidden="true" />
                Edit your message
              </button>
            </div>
          </div>
        )}

        {/* Guestbook Wishes Wall */}
        {wishes.length > 0 && (
          <div className="guestbook-wishes-section" aria-label="Wishes from family and friends">
            <h3 className="guestbook-wishes-heading">WISHES &amp; BLESSINGS</h3>
            <div className="guestbook-wishes-grid">
              {wishes.map((wish) => (
                <article key={wish.id} className="guestbook-wish-card">
                  <p className="guestbook-wish-quote">&ldquo;{wish.message}&rdquo;</p>
                  <footer className="guestbook-wish-author">— {wish.guest}</footer>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="join-us-bottom-fade" aria-hidden="true" />
    </section>
  );
}
