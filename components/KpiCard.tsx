"use client";

import { useEffect, useState } from "react";
import { ReactNode } from "react";

interface KpiCardProps {
  label: string;
  value: number | string;
  subtitle?: string;
  icon: ReactNode;
  iconColor?: string;
  iconBg?: string;
  delay?: number;
  format?: "number" | "score" | "text";
  scoreColor?: string;
}

export default function KpiCard({
  label,
  value,
  subtitle,
  icon,
  iconColor = "#58a6ff",
  iconBg = "rgba(88, 166, 255, 0.1)",
  delay = 0,
  format = "number",
  scoreColor,
}: KpiCardProps) {
  const [displayed, setDisplayed] = useState(0);
  const [visible, setVisible] = useState(false);
  const numericValue = typeof value === "number" ? value : parseFloat(String(value)) || 0;

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(showTimer);
  }, [delay]);

  useEffect(() => {
    if (!visible) return;
    if (format === "text") return;

    const duration = 800;
    const steps = 40;
    const increment = numericValue / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(current + increment, numericValue);
      setDisplayed(Math.round(current));
      if (step >= steps) clearInterval(timer);
    }, duration / steps);

    return () => clearInterval(timer);
  }, [visible, numericValue, format]);

  const displayValue =
    format === "text"
      ? value
      : format === "score"
      ? `${displayed}/100`
      : displayed;

  const valueColor = scoreColor || "var(--text-primary)";

  return (
    <div
      className="card"
      style={{
        padding: "24px",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: `opacity 0.4s ease ${delay}ms, transform 0.4s ease ${delay}ms`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle gradient glow */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "120px",
          height: "120px",
          background: `radial-gradient(circle, ${iconColor}12 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ flex: 1 }}>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
              margin: "0 0 12px",
            }}
          >
            {label}
          </p>

          <div
            style={{
              fontSize: "2.25rem",
              fontWeight: 700,
              color: valueColor,
              lineHeight: 1,
              letterSpacing: "-0.02em",
              fontVariantNumeric: "tabular-nums",
              animation: visible ? "countUp 0.4s ease forwards" : "none",
            }}
          >
            {displayValue}
          </div>

          {subtitle && (
            <p
              style={{
                fontSize: "12px",
                color: "var(--text-secondary)",
                margin: "8px 0 0",
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Icon container */}
        <div
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "10px",
            background: iconBg,
            border: `1px solid ${iconColor}30`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
