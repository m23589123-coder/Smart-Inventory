/** DEMONSTRATION DATA ONLY — sample physical counts (actual quantity on the shelf). */
const count = (actual, countedAt) => ({ actual, countedAt })

export const initialCounts = {
  'PRD-1001': count(142, '2026-12-02'),
  'PRD-1004': count(210, '2026-12-02'),
  'PRD-2001': count(188, '2026-12-02'),
  'PRD-3001': count(120, '2026-12-02'),
  'PRD-3004': count(87, '2026-12-02'),
  'PRD-5001': count(69, '2026-12-02'),
  'PRD-7001': count(175, '2026-12-02'),
  'PRD-1005': count(151, '2026-12-04'),
  'PRD-3003': count(9, '2026-12-04'),
  'PRD-4001': count(71, '2026-12-03'),
  'PRD-5003': count(160, '2026-12-03'),
  'PRD-6001': count(33, '2026-12-04'),
  'PRD-6002': count(8, '2026-12-04'),
}
