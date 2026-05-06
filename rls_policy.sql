-- ============================================================
-- RLS (Row Level Security) Script for pr_metrics table
-- Run this in the Supabase SQL Editor if needed
-- ============================================================

-- 1. Enable RLS on the table
ALTER TABLE pr_metrics ENABLE ROW LEVEL SECURITY;

-- 2. Allow anonymous read access (for the anon key / public dashboard)
CREATE POLICY "Allow public read access"
  ON pr_metrics
  FOR SELECT
  TO anon
  USING (true);

-- 3. Allow the service role full access (used server-side in Next.js)
--    The service role bypasses RLS by default — no explicit policy needed.
--    This is just for reference documentation.

-- 4. (Optional) Allow your backend webhook to INSERT new rows using the service role
--    The service role already bypasses RLS, so no INSERT policy is needed.
--    If you ever switch the webhook to use the anon key, uncomment this:
-- CREATE POLICY "Allow anon insert"
--   ON pr_metrics
--   FOR INSERT
--   TO anon
--   WITH CHECK (true);

-- ============================================================
-- To verify RLS is working:
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE tablename = 'pr_metrics';
-- ============================================================
