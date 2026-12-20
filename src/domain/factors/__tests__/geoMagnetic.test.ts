import dayjs from "dayjs";
import { calcDayStorm } from "../geoMagnetic";
import { GeoStormLevel, KpForecastPoint } from "../kpForecast";

const SLOT = 3 * 3_600_000;

// slots start at 00, 03 ... UTC, as NOAA sends them, whatever the local zone is
const now = dayjs("2026-12-04T10:30:00");
const todayStart = now.startOf("day").valueOf();
const firstSlot = Math.ceil(todayStart / SLOT) * SLOT;

/** Slots from the first one of today, `stormLevel(index)` gives G0–G5 */
const slots = (count: number, stormLevel: (i: number) => GeoStormLevel): KpForecastPoint[] =>
    Array.from({ length: count }, (_, i) => ({
        time: new Date(firstSlot + i * SLOT).toISOString(),
        kp: stormLevel(i) === 0 ? 2 : stormLevel(i) + 4,
        status: "predicted",
        stormLevel: stormLevel(i),
    }));

describe("calcDayStorm", () => {
    it("rates the day by its strongest slot: G1 is moderate, G2 strong", () => {
        expect(calcDayStorm(slots(8, () => 0), now)).toEqual({ maxKp: 2, stormLevel: 0, level: "calm" });
        expect(calcDayStorm(slots(8, i => (i === 5 ? 1 : 0)), now)).toEqual({ maxKp: 5, stormLevel: 1, level: "moderate" });
        expect(calcDayStorm(slots(8, i => (i === 5 ? 2 : 1)), now)).toEqual({ maxKp: 6, stormLevel: 2, level: "strong" });
    });

    it("splits days by local midnight", () => {
        // quiet today, a storm from tomorrow's first slot
        const points = slots(16, i => (i < 8 ? 0 : 3));

        expect(calcDayStorm(points, now).level).toBe("calm");
        expect(calcDayStorm(points, now.add(1, "day")).level).toBe("strong");
    });

    it("has no level without most slots of the day", () => {
        expect(calcDayStorm(slots(6, () => 0), now).level).toBe("calm");
        expect(calcDayStorm(slots(5, () => 0), now)).toEqual({ maxKp: null, stormLevel: null, level: null });
        expect(calcDayStorm([], now)).toEqual({ maxKp: null, stormLevel: null, level: null });
    });

    it("uses the given thresholds", () => {
        expect(calcDayStorm(slots(8, () => 1), now, { storm: { moderate: 2, strong: 3 } }).level).toBe("calm");
    });
});
