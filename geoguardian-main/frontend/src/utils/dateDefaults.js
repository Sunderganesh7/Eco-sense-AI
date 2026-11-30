export const SENTINEL_MIN_DATE = "2017-03-28";

export function getTodayUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Sentinel-2 L2A revisit is ~5 days; default end date is 7 days before today (UTC)
 * so we do not select future dates or assume today's observation is already published.
 */
export function getLatestAvailableObservationDate(daysOffset = 7) {
  const today = getTodayUtcDate();
  const targetMs = Date.now() - daysOffset * 86400000;
  const candidate = new Date(targetMs).toISOString().slice(0, 10);
  if (candidate < SENTINEL_MIN_DATE) return SENTINEL_MIN_DATE;
  if (candidate > today) return today;
  return candidate;
}

/**
 * Default start date is 12 months before the selected end date (UTC),
 * clamped to Sentinel-2 availability.
 */
export function getDefaultStartDate(endDateStr) {
  const end = /^\d{4}-\d{2}-\d{2}$/.test(String(endDateStr || ""))
    ? new Date(`${endDateStr}T00:00:00Z`)
    : new Date(`${getLatestAvailableObservationDate()}T00:00:00Z`);

  const start = new Date(end.getTime());
  start.setUTCFullYear(start.getUTCFullYear() - 1);
  const candidate = start.toISOString().slice(0, 10);
  return candidate < SENTINEL_MIN_DATE ? SENTINEL_MIN_DATE : candidate;
}

