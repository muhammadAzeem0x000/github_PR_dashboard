"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Area,
} from "recharts";
import { PrMetric } from "@/types";
import { format } from "date-fns";

interface ScoreChartProps {
  data: PrMetric[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: PrMetric }>;
  label?: string;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const d = payload[0].payload;
  const score = d.quality_score;
  const color =
    score >= 80 ? "var(--success)" : score >= 50 ? "var(--warning)" : "var(--danger)";

  return (
    <div
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: "8px",
        padding: "12px 16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        minWidth: "180px",
      }}
    >
      <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Pull Request #{d.pr_number}
      </p>
      <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginBottom: "8px" }}>
        <span style={{ fontSize: "28px", fontWeight: 700, color, lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>/ 100</span>
      </div>
      <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "8px", marginTop: "4px" }}>
        <p style={{ color: "var(--text-secondary)", fontSize: "12px", margin: "2px 0" }}>
          <span style={{ color: "var(--text-muted)" }}>Author: </span>{d.author}
        </p>
        <p style={{ color: "var(--text-secondary)", fontSize: "12px", margin: "2px 0" }}>
          <span style={{ color: "var(--text-muted)" }}>Date: </span>
          {format(new Date(d.created_at), "MMM d, yyyy")}
        </p>
      </div>
    </div>
  );
}

function getBarFill(score: number) {
  if (score >= 80) return "rgba(63, 185, 80, 0.25)";
  if (score >= 50) return "rgba(210, 153, 34, 0.25)";
  return "rgba(248, 81, 73, 0.25)";
}

export default function ScoreChart({ data }: ScoreChartProps) {
  const sorted = [...data].sort((a, b) => a.pr_number - b.pr_number);

  const chartData = sorted.map((d) => ({
    ...d,
    label: `#${d.pr_number}`,
    fill: getBarFill(d.quality_score),
  }));

  if (chartData.length === 0) {
    return (
      <div
        className="card"
        style={{
          padding: "32px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "320px",
          gap: "12px",
        }}
      >
        <div style={{ fontSize: "40px" }}>📊</div>
        <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No data available yet</p>
        <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>
          PRs will appear here once they are reviewed.
        </p>
      </div>
    );
  }

  return (
    <div
      className="card"
      style={{ padding: "24px", animation: "fadeUp 0.5s ease 0.3s forwards", opacity: 0 }}
    >
      {/* Chart Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "15px", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
            Quality Score Trend
          </h2>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "4px 0 0" }}>
            Score per pull request · threshold at 70
          </p>
        </div>
        <div style={{ display: "flex", gap: "16px", fontSize: "11px", color: "var(--text-muted)" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--success)", display: "inline-block" }} />
            ≥ 80
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--warning)", display: "inline-block" }} />
            50–79
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--danger)", display: "inline-block" }} />
            &lt; 50
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={chartData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#58a6ff" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#58a6ff" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />

          <XAxis
            dataKey="label"
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={32}
          />

          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />

          <ReferenceLine
            y={70}
            stroke="rgba(88, 166, 255, 0.4)"
            strokeDasharray="6 3"
            label={{ value: "Threshold", fill: "var(--accent)", fontSize: 11, position: "right" }}
          />

          <Area
            type="monotone"
            dataKey="quality_score"
            fill="url(#scoreGradient)"
            stroke="none"
          />

          <Bar
            dataKey="quality_score"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
            fill="rgba(88, 166, 255, 0.15)"
          />

          <Line
            type="monotone"
            dataKey="quality_score"
            stroke="#58a6ff"
            strokeWidth={2}
            dot={{ fill: "#58a6ff", r: 4, strokeWidth: 2, stroke: "var(--bg-surface)" }}
            activeDot={{ r: 6, fill: "#79b8ff", stroke: "var(--bg-surface)", strokeWidth: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
