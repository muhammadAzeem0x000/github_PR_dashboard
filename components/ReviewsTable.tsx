"use client";

import { useState } from "react";
import { PrMetric } from "@/types";
import { format } from "date-fns";
import { Eye, ChevronUp, ChevronDown, GitPullRequest, User, Calendar } from "lucide-react";
import MarkdownModal from "./MarkdownModal";

interface ReviewsTableProps {
  data: PrMetric[];
}

type SortKey = "pr_number" | "author" | "quality_score" | "created_at";
type SortDir = "asc" | "desc";

function ScoreBadge({ score }: { score: number }) {
  const [cls, color] =
    score >= 80
      ? ["badge-success", "var(--success)"]
      : score >= 50
      ? ["badge-warning", "var(--warning)"]
      : ["badge-danger", "var(--danger)"];

  return (
    <span
      className={cls}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "3px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: 700,
        fontVariantNumeric: "tabular-nums",
        minWidth: "52px",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          background: color,
          display: "inline-block",
        }}
      />
      {score}
    </span>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ChevronUp size={12} color="var(--border)" />;
  return dir === "asc" ? (
    <ChevronUp size={12} color="var(--accent)" />
  ) : (
    <ChevronDown size={12} color="var(--accent)" />
  );
}

export default function ReviewsTable({ data }: ReviewsTableProps) {
  const [selectedPr, setSelectedPr] = useState<PrMetric | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sorted = [...data].sort((a, b) => {
    let valA = a[sortKey];
    let valB = b[sortKey];
    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();
    if (valA < valB) return sortDir === "asc" ? -1 : 1;
    if (valA > valB) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const thStyle = (key: SortKey): React.CSSProperties => ({
    padding: "10px 16px",
    textAlign: "left",
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    color: sortKey === key ? "var(--accent)" : "var(--text-muted)",
    cursor: "pointer",
    userSelect: "none",
    whiteSpace: "nowrap",
    transition: "color 0.15s",
  });

  if (data.length === 0) {
    return (
      <div
        className="card"
        style={{
          padding: "48px 32px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <GitPullRequest size={32} color="var(--text-muted)" />
        <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: 0 }}>
          No pull requests reviewed yet
        </p>
      </div>
    );
  }

  return (
    <>
      <div
        className="card"
        style={{ animation: "fadeUp 0.5s ease 0.5s forwards", opacity: 0, overflow: "hidden" }}
      >
        {/* Table Header */}
        <div
          style={{
            padding: "20px 24px 16px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2 style={{ fontSize: "15px", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
              Recent Reviews
            </h2>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "4px 0 0" }}>
              {data.length} total · click a column header to sort · &ldquo;View&rdquo; to read the AI summary
            </p>
          </div>
          <div
            style={{
              padding: "4px 10px",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              fontSize: "12px",
              color: "var(--text-muted)",
            }}
          >
            {sorted.length} entries
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                <th style={thStyle("pr_number")} onClick={() => handleSort("pr_number")}>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <GitPullRequest size={12} />
                    PR #
                    <SortIcon active={sortKey === "pr_number"} dir={sortDir} />
                  </span>
                </th>
                <th style={thStyle("author")} onClick={() => handleSort("author")}>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <User size={12} />
                    Author
                    <SortIcon active={sortKey === "author"} dir={sortDir} />
                  </span>
                </th>
                <th style={thStyle("quality_score")} onClick={() => handleSort("quality_score")}>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    Score
                    <SortIcon active={sortKey === "quality_score"} dir={sortDir} />
                  </span>
                </th>
                <th style={thStyle("created_at")} onClick={() => handleSort("created_at")}>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Calendar size={12} />
                    Date
                    <SortIcon active={sortKey === "created_at"} dir={sortDir} />
                  </span>
                </th>
                <th style={{ ...thStyle("created_at"), cursor: "default" }}>Summary</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((pr, idx) => (
                <tr
                  key={pr.id}
                  className="table-row-hover"
                  style={{
                    borderBottom:
                      idx < sorted.length - 1 ? "1px solid var(--border-subtle)" : "none",
                    animation: `fadeUp 0.3s ease ${idx * 40}ms both`,
                  }}
                >
                  {/* PR Number */}
                  <td style={{ padding: "14px 16px" }}>
                    <span
                      style={{
                        fontWeight: 600,
                        color: "var(--accent)",
                        fontSize: "13px",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      #{pr.pr_number}
                    </span>
                  </td>

                  {/* Author */}
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div
                        style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "50%",
                          background: `hsl(${(pr.author.charCodeAt(0) * 37) % 360}, 50%, 30%)`,
                          border: "1px solid var(--border)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "var(--text-primary)",
                          flexShrink: 0,
                        }}
                      >
                        {pr.author.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: "13px", color: "var(--text-primary)" }}>
                        {pr.author}
                      </span>
                    </div>
                  </td>

                  {/* Score */}
                  <td style={{ padding: "14px 16px" }}>
                    <ScoreBadge score={pr.quality_score} />
                  </td>

                  {/* Date */}
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                      {format(new Date(pr.created_at), "MMM d, yyyy")}
                    </span>
                    <br />
                    <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                      {format(new Date(pr.created_at), "h:mm a")}
                    </span>
                  </td>

                  {/* View Button */}
                  <td style={{ padding: "14px 16px" }}>
                    <button
                      id={`view-review-${pr.pr_number}`}
                      onClick={() => setSelectedPr(pr)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "6px 12px",
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        borderRadius: "6px",
                        color: "var(--text-secondary)",
                        fontSize: "12px",
                        fontWeight: 500,
                        cursor: "pointer",
                        transition: "all 0.15s",
                        whiteSpace: "nowrap",
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget as HTMLButtonElement;
                        el.style.borderColor = "var(--accent)";
                        el.style.color = "var(--accent)";
                        el.style.background = "rgba(88, 166, 255, 0.08)";
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget as HTMLButtonElement;
                        el.style.borderColor = "var(--border)";
                        el.style.color = "var(--text-secondary)";
                        el.style.background = "var(--bg-elevated)";
                      }}
                    >
                      <Eye size={13} />
                      View Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Markdown Modal */}
      {selectedPr && (
        <MarkdownModal pr={selectedPr} onClose={() => setSelectedPr(null)} />
      )}
    </>
  );
}
