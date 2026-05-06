"use client";

import { GitPullRequest, Zap } from "lucide-react";

export default function Header() {
  const now = new Date();
  const formatted = now.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <header
      style={{
        background: "var(--bg-surface)",
        borderBottom: "1px solid var(--border)",
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(8px)",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "12px 24px",
          minHeight: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        {/* Left — Logo + Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #1f6feb 0%, #58a6ff 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 0 16px rgba(88, 166, 255, 0.3)",
            }}
          >
            <GitPullRequest size={20} color="#fff" />
          </div>
          <div>
            <h1
              style={{
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--text-primary)",
                letterSpacing: "-0.01em",
                margin: 0,
              }}
            >
              Autonomous PR Review Analytics
            </h1>
            <p
              style={{
                fontSize: "11px",
                color: "var(--text-muted)",
                margin: 0,
                letterSpacing: "0.02em",
              }}
            >
              AI-Powered Code Quality Dashboard
            </p>
          </div>
        </div>

        {/* Right — Live indicator + timestamp */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(63, 185, 80, 0.08)",
              border: "1px solid rgba(63, 185, 80, 0.2)",
              borderRadius: "20px",
              padding: "4px 10px",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "var(--success)",
                display: "block",
                animation: "pulse-ring 2s ease infinite",
              }}
            />
            <span style={{ fontSize: "11px", color: "var(--success)", fontWeight: 500 }}>
              Live
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              color: "var(--text-muted)",
              fontSize: "12px",
            }}
          >
            <Zap size={12} />
            <span>Updated {formatted}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
