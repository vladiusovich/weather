import { NoaaKpForecastResponse, NoaaKpStatus } from "@appTypes/spaceWeather/noaaKpForecastResponse";
import { NoaaAlertsResponse } from "@appTypes/spaceWeather/noaaAlertsResponse";
import { GeoStormLevel, KpForecastPoint } from "@domain/factors/kpForecast";
import { GeoAlertKind, GeoMagneticAlert } from "../types/GeoMagneticAlert";

const KP_STATUSES: readonly NoaaKpStatus[] = ["observed", "estimated", "predicted"];

/**
 * Geomagnetic message codes (see swpc.noaa.gov/content/space-weather-scales):
 * ALTK = K-index alert, WARK = K-index warning, WATA = storm watch,
 * SUMK = K-index summary, WARSUD/SUMSUD = sudden impulse.
 */
const GEO_CODE_PREFIXES = ["ALTK", "WARK", "WATA", "SUMK", "WARSUD", "SUMSUD"] as const;

/**
 * Kp 5 = G1 ... Kp 9 = G5. Kp is given in thirds and NOAA rounds it:
 * 4.67 ("5−") is already G1, 4.33 ("4+") is not.
 */
export const kpToStormLevel = (kp: number): GeoStormLevel => {
    if (!Number.isFinite(kp)) return 0;
    const whole = Math.round(kp);
    if (whole < 5) return 0;
    return Math.min(5, whole - 4) as GeoStormLevel;
};

/** "G1".."G5" from NOAA, or null when absent or unreadable */
const parseNoaaScale = (value: unknown): GeoStormLevel | null => {
    const match = typeof value === "string" ? /^G([1-5])$/.exec(value.trim()) : null;
    return match ? Number(match[1]) as GeoStormLevel : null;
};

/** SWPC sends UTC without a suffix: "2026-12-03T21:00:00" or "2026-12-03 12:09:35.423" */
const toIsoUtc = (value: string): string | null => {
    const normalized = value.trim().replace(" ", "T");
    const withZone = /(?:Z|[+-]\d\d:?\d\d)$/.test(normalized) ? normalized : `${normalized}Z`;
    const date = new Date(withZone);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

/** Converts the legacy "array of arrays with header row" shape into objects */
const normalizeKpRows = (response: NoaaKpForecastResponse): Record<string, unknown>[] => {
    if (response.length === 0 || !Array.isArray(response[0])) {
        return (response as unknown[]).filter(
            (row): row is Record<string, unknown> => row !== null && typeof row === "object",
        );
    }

    const [header, ...rows] = response as (string | null)[][];
    return rows.map(row => Object.fromEntries(header.map((key, i) => [key ?? String(i), row[i]])));
};

/** First non-empty line after the header block ("Issue Time: ...") */
const extractTitle = (message: string): string => {
    const lines = message.split(/\r?\n/).map(line => line.trim());
    const issueIndex = lines.findIndex(line => line.startsWith("Issue Time:"));
    return lines.slice(issueIndex + 1).find(line => line.length > 0) ?? "";
};

const detectKind = (code: string, title: string): GeoAlertKind => {
    if (/^CANCEL/i.test(title)) return "cancel";
    if (code.startsWith("WAT")) return "watch";
    if (code.startsWith("WAR")) return "warning";
    if (code.startsWith("ALT")) return "alert";
    return "summary";
};

/** Highest "G1".."G5" in the text, falling back to "K-index of N" */
const extractStormLevel = (message: string): GeoStormLevel => {
    const gLevels = [...message.matchAll(/\bG([1-5])\b/g)].map(m => Number(m[1]));
    if (gLevels.length > 0) return Math.max(...gLevels) as GeoStormLevel;

    const kMatch = /K-index of (\d)/i.exec(message);
    return kMatch ? kpToStormLevel(Number(kMatch[1])) : 0;
};

/** products/noaa-planetary-k-index-forecast.json -> points sorted by time; invalid rows are dropped */
export const parseKpForecast = (response: NoaaKpForecastResponse | null | undefined): KpForecastPoint[] => {
    if (!Array.isArray(response)) return [];

    const points: KpForecastPoint[] = [];

    for (const row of normalizeKpRows(response)) {
        const time = typeof row.time_tag === "string" ? toIsoUtc(row.time_tag) : null;
        const kp = typeof row.kp === "number" ? row.kp : parseFloat(String(row.kp));
        if (!time || !Number.isFinite(kp)) continue;

        const status = KP_STATUSES.includes(row.observed as NoaaKpStatus)
            ? row.observed as NoaaKpStatus
            : "predicted";

        // NOAA's own scale wins; Kp is the fallback
        const stormLevel = parseNoaaScale(row.noaa_scale) ?? kpToStormLevel(kp);
        points.push({ time, kp, status, stormLevel });
    }

    return points.sort((a, b) => a.time.localeCompare(b.time));
};

/** products/alerts.json -> geomagnetic bulletins only (radiation/radio ones are skipped), newest first */
export const parseAlerts = (response: NoaaAlertsResponse | null | undefined): GeoMagneticAlert[] => {
    if (!Array.isArray(response)) return [];

    const alerts: GeoMagneticAlert[] = [];

    for (const row of response) {
        if (!row || typeof row.message !== "string") continue;

        const code = /Space Weather Message Code:\s*(\w+)/.exec(row.message)?.[1];
        if (!code || !GEO_CODE_PREFIXES.some(prefix => code.startsWith(prefix))) continue;

        const issuedAt = toIsoUtc(String(row.issue_datetime ?? ""));
        if (!issuedAt) continue;

        const title = extractTitle(row.message);

        alerts.push({
            productId: String(row.product_id ?? ""),
            code,
            kind: detectKind(code, title),
            issuedAt,
            title,
            stormLevel: extractStormLevel(row.message),
            message: row.message.replace(/\r\n/g, "\n").trim(),
        });
    }

    return alerts.sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
};
