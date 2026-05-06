export interface PrMetric {
  id: number;
  pr_number: number;
  author: string;
  quality_score: number;
  review_summary: string;
  created_at: string;
}

export interface KpiData {
  totalPRs: number;
  averageScore: number;
  lowestScore: number;
  lowestScorePR: number;
  highestScore: number;
  highestScorePR: number;
}
