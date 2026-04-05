import { MAX_REPORTING_RANGE_MS } from "./constants";

const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseYyyyMmDd(s: string): Date {
  const m = YMD.exec(s.trim());
  if (!m) throw new Error(`Invalid date "${s}". Use YYYY-MM-DD.`);
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d, 0, 0, 0, 0));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) {
    throw new Error(`Invalid calendar date: ${s}`);
  }
  return dt;
}

/** RFC 3339 start/end of UTC day for reporting API */
export function toReportingRange(fromYmd: string, toYmd: string): {
  startDate: string;
  endDate: string;
} {
  const start = parseYyyyMmDd(fromYmd);
  const end = parseYyyyMmDd(toYmd);
  if (end.getTime() < start.getTime()) {
    throw new Error("end date must be on or after start date");
  }
  const span = end.getTime() - start.getTime();
  if (span > MAX_REPORTING_RANGE_MS) {
    throw new Error(
      "PayPal reporting allows at most 31 days per request. Narrow your date range.",
    );
  }
  const startDate = `${fromYmd.trim()}T00:00:00.000Z`;
  const endDate = `${toYmd.trim()}T23:59:59.999Z`;
  return { startDate, endDate };
}
