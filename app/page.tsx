import { createServerSupabaseClient } from "@/lib/supabase";
import { PrMetric, KpiData } from "@/types";
import Header from "@/components/Header";
import KpiCard from "@/components/KpiCard";
import ScoreChart from "@/components/ScoreChart";
import ReviewsTable from "@/components/ReviewsTable";
import {
  GitPullRequest,
  TrendingUp,
  AlertTriangle,
  Trophy,
} from "lucide-react";

async function fetchMetrics(): Promise<{ data: PrMetric[]; error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("pr_metrics")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return { data: [], error: error.message };
    return { data: data as PrMetric[], error: null };
  } catch (err) {
    return { data: [], error: String(err) };
  }
}

function computeKpis(data: PrMetric[]): KpiData {
  if (!data.length) {
    return { totalPRs: 0, averageScore: 0, lowestScore: 0, lowestScorePR: 0, highestScore: 0, highestScorePR: 0 };
  }
  const scores = data.map((d) => d.quality_score);
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const minEntry = data.find((d) => d.quality_score === min)!;
  const maxEntry = data.find((d) => d.quality_score === max)!;
  return {
    totalPRs: data.length,
    averageScore: avg,
    lowestScore: min,
    lowestScorePR: minEntry.pr_number,
    highestScore: max,
    highestScorePR: maxEntry.pr_number,
  };
}

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function DashboardPage() {
  const { data, error } = await fetchMetrics();
  const kpis = computeKpis(data);

  const avgScoreColor =
    kpis.averageScore >= 80
      ? "var(--success)"
      : kpis.averageScore >= 50
      ? "var(--warning)"
      : "var(--danger)";

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <Header />

      <main
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "32px 24px 64px",
        }}
      >
        {/* ── Page Title ───────────────────────────────────────── */}
        <div
          style={{
            marginBottom: "32px",
            animation: "fadeUp 0.4s ease forwards",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--accent)",
                background: "rgba(88,166,255,0.08)",
                border: "1px solid rgba(88,166,255,0.2)",
                padding: "3px 8px",
                borderRadius: "4px",
              }}
            >
              Dashboard
            </span>
          </div>
          <h1
            style={{
              fontSize: "clamp(22px, 4vw, 32px)",
              fontWeight: 800,
              color: "var(--text-primary)",
              margin: 0,
              letterSpacing: "-0.03em",
            }}
          >
            PR Review Analytics
          </h1>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: "6px 0 0" }}>
            Autonomous AI-powered code quality metrics for your GitHub repositories.
          </p>
        </div>

        {/* ── Error Banner ─────────────────────────────────────── */}
        {error && (
          <div
            style={{
              padding: "14px 18px",
              background: "var(--danger-bg)",
              border: "1px solid rgba(248,81,73,0.3)",
              borderRadius: "8px",
              color: "var(--danger)",
              fontSize: "13px",
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <AlertTriangle size={16} />
            <div>
              <strong>Failed to fetch data</strong>
              <p style={{ margin: "2px 0 0", opacity: 0.8, fontSize: "12px" }}>{error}</p>
            </div>
          </div>
        )}

        {/* ── KPI Cards ────────────────────────────────────────── */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "28px",
          }}
          aria-label="Key Performance Indicators"
        >
          <KpiCard
            label="Total PRs Reviewed"
            value={kpis.totalPRs}
            subtitle="All time"
            icon={<GitPullRequest size={20} color="#58a6ff" />}
            iconColor="#58a6ff"
            iconBg="rgba(88, 166, 255, 0.1)"
            delay={0}
          />
          <KpiCard
            label="Average Quality Score"
            value={kpis.averageScore}
            subtitle="Across all reviews"
            icon={<TrendingUp size={20} color={avgScoreColor} />}
            iconColor={avgScoreColor}
            iconBg={`${avgScoreColor}18`}
            format="score"
            scoreColor={avgScoreColor}
            delay={100}
          />
          <KpiCard
            label="Lowest Score — Flag"
            value={kpis.lowestScore}
            subtitle={kpis.lowestScorePR ? `PR #${kpis.lowestScorePR} needs attention` : "N/A"}
            icon={<AlertTriangle size={20} color="var(--danger)" />}
            iconColor="var(--danger)"
            iconBg="var(--danger-bg)"
            scoreColor="var(--danger)"
            delay={200}
          />
          <KpiCard
            label="Highest Score"
            value={kpis.highestScore}
            subtitle={kpis.highestScorePR ? `PR #${kpis.highestScorePR} — excellent work` : "N/A"}
            icon={<Trophy size={20} color="var(--success)" />}
            iconColor="var(--success)"
            iconBg="var(--success-bg)"
            scoreColor="var(--success)"
            delay={300}
          />
        </section>

        {/* ── Chart ────────────────────────────────────────────── */}
        <section style={{ marginBottom: "28px" }} aria-label="Quality score trend chart">
          <ScoreChart data={data} />
        </section>

        {/* ── Reviews Table ─────────────────────────────────────── */}
        <section aria-label="Recent PR reviews table">
          <ReviewsTable data={data} />
        </section>

        {/* ── Footer ───────────────────────────────────────────── */}
        <footer
          style={{
            marginTop: "48px",
            paddingTop: "24px",
            borderTop: "1px solid var(--border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
            Autonomous Code Review Dashboard · Powered by OpenAI + Supabase
          </p>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
            Auto-refreshes every 60s (ISR)
          </p>
        </footer>
      </main>
    </div>
  );
}
