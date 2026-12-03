import dayjs from "dayjs";
import { GeoMagneticAlert, KpForecastPoint } from "@services/spaceWeather/types/KpForecast";
import { kpToStormLevel } from "@services/spaceWeather/utils/spaceWeather.parsers";
import {
    findCurrentPoint, findPeak, getActiveStormAlert, getSlotLabels, getSlotShift, groupByDay,
    toSlotIndex,
} from "../utils/geoMagnetic.helpers";

const point = (time: string, kp: number, status: KpForecastPoint["status"] = "observed"): KpForecastPoint => ({
    time: new Date(time).toISOString(),
    kp,
    status,
    stormLevel: kpToStormLevel(kp),
});

/** Every 3 hours from `start`, one Kp per slot */
const series = (start: string, kps: number[]) =>
    kps.map((kp, i) => point(new Date(Date.parse(start) + i * 3 * 3_600_000).toISOString(), kp));

describe("findCurrentPoint", () => {
    const points = series("2026-12-03T00:00:00Z", [1, 2, 3]);

    it("returns the slot containing now", () => {
        expect(findCurrentPoint(points, Date.parse("2026-12-03T04:30:00Z"))?.kp).toBe(2);
        expect(findCurrentPoint(points, Date.parse("2026-12-03T03:00:00Z"))?.kp).toBe(2);
    });

    it("falls back to the latest started slot when there is a gap", () => {
        expect(findCurrentPoint(points, Date.parse("2026-12-03T20:00:00Z"))?.kp).toBe(3);
    });

    it("returns undefined before the first slot or for no data", () => {
        expect(findCurrentPoint(points, Date.parse("2026-12-02T23:00:00Z"))).toBeUndefined();
        expect(findCurrentPoint([], Date.now())).toBeUndefined();
    });
});

describe("findPeak", () => {
    const points = series("2026-12-03T00:00:00Z", [1, 5, 3, 5, 7]);

    it("finds the highest Kp within the range, earliest on a tie", () => {
        const from = Date.parse("2026-12-03T00:00:00Z");
        expect(findPeak(points, from, Date.parse("2026-12-03T12:00:00Z"))?.time).toBe("2026-12-03T03:00:00.000Z");
        expect(findPeak(points, from, Date.parse("2026-12-04T00:00:00Z"))?.kp).toBe(7);
    });

    it("returns undefined for an empty range", () => {
        expect(findPeak(points, Date.parse("2026-12-05T00:00:00Z"), Date.parse("2026-12-06T00:00:00Z"))).toBeUndefined();
    });
});

describe("groupByDay", () => {
    /** Start of the i-th real Kp slot of a local day; works in any machine time zone */
    const slotAt = (day: string, i: number) => {
        const midnight = dayjs(day).startOf("day");
        return midnight.add(getSlotShift(midnight.utcOffset()) + i * 180, "minute").toISOString();
    };
    const now = dayjs("2026-12-03T10:00:00");
    const points = [
        point(slotAt("2026-12-01", 7), 9), // before yesterday: dropped
        point(slotAt("2026-12-02", 0), 1),
        point(slotAt("2026-12-02", 7), 4),
        point(slotAt("2026-12-03", 3), 2),
        point(slotAt("2026-12-04", 5), 6, "predicted"),
    ];

    it("starts from yesterday and splits by local day", () => {
        const days = groupByDay(points, now);

        expect(days.map(d => d.key)).toEqual(["2026-12-02", "2026-12-03", "2026-12-04"]);
        expect(days.map(d => d.isToday)).toEqual([false, true, false]);
        expect(days.map(d => d.maxKp)).toEqual([4, 2, 6]);
    });

    it("places each point into its 3-hour slot", () => {
        const [yesterday, today, tomorrow] = groupByDay(points, now);

        expect(yesterday.slots.map(s => s?.kp ?? null)).toEqual([1, null, null, null, null, null, null, 4]);
        expect(today.slots[3]?.kp).toBe(2);
        expect(tomorrow.slots[5]?.status).toBe("predicted");
    });
});

describe("getActiveStormAlert", () => {
    const alert = (code: string, kind: GeoMagneticAlert["kind"], issuedAt: string, stormLevel = 1): GeoMagneticAlert => ({
        productId: code,
        code,
        kind,
        issuedAt,
        title: `${kind} ${code}`,
        stormLevel: stormLevel as GeoMagneticAlert["stormLevel"],
        message: "",
    });
    const now = Date.parse("2026-12-03T12:00:00Z");

    it("returns the newest storm bulletin", () => {
        const alerts = [
            alert("ALTK05", "alert", "2026-12-03T10:00:00Z"),
            alert("WATA20", "watch", "2026-12-02T17:00:00Z"),
        ];
        expect(getActiveStormAlert(alerts, now)?.code).toBe("ALTK05");
    });

    it("skips summaries, bulletins below G1 and cancelled ones", () => {
        const alerts = [
            alert("WATA20", "cancel", "2026-12-03T11:00:00Z"),
            alert("SUMK05", "summary", "2026-12-03T10:30:00Z"),
            alert("WARK04", "warning", "2026-12-03T10:00:00Z", 0),
            alert("WATA20", "watch", "2026-12-02T17:00:00Z"),
            alert("WATA30", "watch", "2026-12-02T12:00:00Z", 2),
        ];
        expect(getActiveStormAlert(alerts, now)?.code).toBe("WATA30");
    });

    it("ignores bulletins older than 72 hours", () => {
        expect(getActiveStormAlert([alert("WATA20", "watch", "2026-11-29T12:00:00Z")], now)).toBeUndefined();
    });
});

describe("slots in local time", () => {
    it.each([
        [180, 0], [0, 0], [120, 120], [300, 120], [330, 150], [-300, 60], [-210, 150],
    ])("offset %p min -> first slot at %p min", (offset, shift) => {
        expect(getSlotShift(offset)).toBe(shift);
    });

    it("places slots by local start time", () => {
        // UTC+3 (Moscow): 00:00 -> 0, 21:00 -> 7
        expect(toSlotIndex(0, 180)).toBe(0);
        expect(toSlotIndex(21 * 60, 180)).toBe(7);
        // UTC+2: slots start at 02, 05 ... 23
        expect(toSlotIndex(2 * 60, 120)).toBe(0);
        expect(toSlotIndex(23 * 60, 120)).toBe(7);
        // UTC+5:30: 05:30 is the second slot of the day
        expect(toSlotIndex(5 * 60 + 30, 330)).toBe(1);
    });

    it("labels columns with local start hours", () => {
        expect(getSlotLabels(180)).toEqual(["00", "03", "06", "09", "12", "15", "18", "21"]);
        expect(getSlotLabels(120)).toEqual(["02", "05", "08", "11", "14", "17", "20", "23"]);
        expect(getSlotLabels(330)[0]).toBe("02:30");
    });
});
