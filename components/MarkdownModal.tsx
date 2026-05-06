"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { X, GitPullRequest, User, Star } from "lucide-react";
import { PrMetric } from "@/types";
import { format } from "date-fns";

interface MarkdownModalProps {
  pr: PrMetric;
  onClose: () => void;
}

function ScoreBadge({ score }: { score: number }) {
  const [color, label] =
    score >= 80
      ? ["var(--success)", "Excellent"]
      : score >= 50
      ? ["var(--warning)", "Needs Review"]
      : ["var(--danger)", "Critical"];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "4px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: 600,
        color,
        background: `${color}15`,
        border: `1px solid ${color}30`,
      }}
    >
      <Star size={10} />
      {score}/100 · {label}
    </span>
  );
}

export default function MarkdownModal({ pr, onClose }: MarkdownModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="animate-overlay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(1, 4, 9, 0.85)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        className="animate-modal-in"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "760px",
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
          overflow: "hidden",
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "16px",
            flexShrink: 0,
            background: "var(--bg-elevated)",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <GitPullRequest size={16} color="var(--accent)" />
              <span style={{ fontSize: "13px", color: "var(--accent)", fontWeight: 600 }}>
                Pull Request #{pr.pr_number}
              </span>
            </div>
            <h2
              style={{
                fontSize: "17px",
                fontWeight: 700,
                color: "var(--text-primary)",
                margin: "0 0 10px",
              }}
            >
              AI Code Review Summary
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                <User size={12} color="var(--text-muted)" />
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{pr.author}</span>
              </div>
              <span style={{ color: "var(--border)", fontSize: "12px" }}>·</span>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                {format(new Date(pr.created_at), "MMM d, yyyy 'at' h:mm a")}
              </span>
              <span style={{ color: "var(--border)", fontSize: "12px" }}>·</span>
              <ScoreBadge score={pr.quality_score} />
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "6px",
              background: "transparent",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "background 0.15s, color 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "var(--danger-bg)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--danger)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--danger)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--text-muted)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body — Scrollable Markdown */}
        <div
          style={{
            padding: "24px",
            overflowY: "auto",
            flex: 1,
          }}
        >
          <div className="prose-dark">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {pr.review_summary}
            </ReactMarkdown>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: "12px 24px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            justifyContent: "flex-end",
            flexShrink: 0,
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "8px 16px",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              color: "var(--text-secondary)",
              fontSize: "13px",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--text-muted)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)";
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
