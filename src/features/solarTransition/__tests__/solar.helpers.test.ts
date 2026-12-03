import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { formatDelta, formatDuration, toSolarDays } from "../utils/solar.helpers";

dayjs.extend(utc);

// minimal i18n stub: returns "key|json(params)"
const t = ((key: string, p?: object) => `${key}|${JSON.stringify(p ?? {})}`) as any;

const daily = [
    { time: "2026-11-28", sunrise: "2026-11-28T05:00", sunset: "2026-11-28T14:30" },
    { time: "2026-11-29", sunrise: "2026-11-29T05:02", sunset: "2026-11-29T14:29" },
];

describe("solar.helpers", () => {
    it("parses GMT times, computes daylight and delta", () => {
        const days = toSolarDays(daily, dayjs.utc("2026-11-28T10:00").local());
        expect(days).toHaveLength(2);
        expect(days[0].daylight).toBe(9.5 * 3600);
        expect(days[0].delta).toBeNull();
        expect(days[1].delta).toBe(-3 * 60);
        expect(days[0].sunrise.utc().format("HH:mm")).toBe("05:00");
    });

    it("skips days without sunrise/sunset", () => {
        expect(toSolarDays([{ time: "2026-11-28" }])).toHaveLength(0);
    });

    it("formats duration and delta", () => {
        expect(formatDuration(t, 9 * 3600 + 28 * 60)).toBe("meteo.solar.duration|{\"h\":9,\"m\":28}");
        expect(formatDelta(t, -180)).toBe("meteo.solar.deltaMinutes|{\"sign\":\"−\",\"m\":3}");
        expect(formatDelta(t, 45)).toBe("meteo.solar.deltaSeconds|{\"sign\":\"+\",\"s\":45}");
        expect(formatDelta(t, 0)).toBe("meteo.solar.noChange|{}");
    });
});
