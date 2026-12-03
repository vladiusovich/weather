/* eslint-disable camelcase -- fixtures mirror the NOAA SWPC JSON, which uses snake_case */
import { kpToStormLevel, parseAlerts, parseKpForecast } from "../utils/spaceWeather.parsers";
import { NoaaKpForecastResponse } from "@appTypes/spaceWeather/noaaKpForecastResponse";
import { NoaaAlertsResponse } from "@appTypes/spaceWeather/noaaAlertsResponse";

/** Trimmed real answer of products/noaa-planetary-k-index-forecast.json */
const kpResponse: NoaaKpForecastResponse = [
    { time_tag: "2026-12-03T03:00:00", kp: 2.33, observed: "estimated", noaa_scale: null },
    { time_tag: "2026-11-26T00:00:00", kp: 0.33, observed: "observed", noaa_scale: null },
    { time_tag: "2026-12-04T12:00:00", kp: 5.33, observed: "predicted", noaa_scale: "G1" },
];

/** SWPC bulletin: header block, blank line, then the headline and body */
const bulletin = (code: string, issueTime: string, body: string) =>
    `Space Weather Message Code: ${code}\r\nSerial Number: 1\r\nIssue Time: ${issueTime}\r\n\r\n${body}`;

const watchMessage = bulletin("WATA20", "2026 Dec 02 1703 UTC", "WATCH: Geomagnetic Storm Category G1 Predicted \n")
    + "Highest Storm Level Predicted by Day:\n"
    + "Dec 03:  None (Below G1)   Dec 04:  G1 (Minor)   Dec 05:  G1 (Minor)   \n";

const alertsResponse: NoaaAlertsResponse = [
    {
        product_id: "EF3A",
        issue_datetime: "2026-12-03 12:09:35.423",
        message: bulletin("ALTEF3", "2026 Dec 03 1209 UTC", "CONTINUED ALERT: Electron 2MeV Integral Flux exceeded 1,000pfu"),
    },
    { product_id: "A20F", issue_datetime: "2026-12-02 17:03:10.203", message: watchMessage },
    {
        product_id: "K05A",
        issue_datetime: "2026-12-03 01:10:00.000",
        message: bulletin("ALTK05", "2026 Dec 03 0110 UTC", "ALERT: Geomagnetic K-index of 5\r\nThreshold Reached: 2026 Dec 03 0109 UTC"),
    },
];

describe("kpToStormLevel", () => {
    it.each([
        [0, 0], [4.33, 0], [4.67, 1], [5, 1], [5.33, 1], [5.67, 2], [6, 2], [7.33, 3], [8, 4], [9, 5], [NaN, 0],
    ])("Kp %p -> G%p", (kp, level) => {
        expect(kpToStormLevel(kp)).toBe(level);
    });
});

describe("parseKpForecast", () => {
    it("maps rows to UTC points sorted by time", () => {
        expect(parseKpForecast(kpResponse)).toEqual([
            { time: "2026-11-26T00:00:00.000Z", kp: 0.33, status: "observed", stormLevel: 0 },
            { time: "2026-12-03T03:00:00.000Z", kp: 2.33, status: "estimated", stormLevel: 0 },
            { time: "2026-12-04T12:00:00.000Z", kp: 5.33, status: "predicted", stormLevel: 1 },
        ]);
    });

    it("prefers the NOAA scale over the Kp-based level", () => {
        const [point] = parseKpForecast([
            { time_tag: "2026-12-03T00:00:00", kp: 4.33, observed: "estimated", noaa_scale: "G1" },
        ]);

        expect(point.stormLevel).toBe(1);
    });

    it("accepts the legacy array-of-arrays format with a header row", () => {
        expect(parseKpForecast([
            ["time_tag", "kp", "observed", "noaa_scale"],
            ["2026-12-03 03:00:00", "6.00", "observed", "G2"],
        ])).toEqual([
            { time: "2026-12-03T03:00:00.000Z", kp: 6, status: "observed", stormLevel: 2 },
        ]);
    });

    it("drops broken rows instead of failing", () => {
        expect(parseKpForecast([
            { time_tag: "garbage", kp: 1, observed: "observed", noaa_scale: null },
            { time_tag: "2026-12-03T00:00:00", kp: null as any, observed: "observed", noaa_scale: null },
            null as any,
            { time_tag: "2026-12-03T06:00:00", kp: 1, observed: "unknown" as any, noaa_scale: null },
        ])).toEqual([
            { time: "2026-12-03T06:00:00.000Z", kp: 1, status: "predicted", stormLevel: 0 },
        ]);
    });

    it("returns an empty list for an empty or non-array answer", () => {
        expect(parseKpForecast(null)).toEqual([]);
        expect(parseKpForecast({} as any)).toEqual([]);
    });
});

describe("parseAlerts", () => {
    it("keeps only geomagnetic bulletins, newest first", () => {
        expect(parseAlerts(alertsResponse).map(a => a.code)).toEqual(["ALTK05", "WATA20"]);
    });

    it("parses kind, title, storm level and issue time", () => {
        const [kAlert, watch] = parseAlerts(alertsResponse);

        expect(watch).toMatchObject({
            productId: "A20F",
            kind: "watch",
            issuedAt: "2026-12-02T17:03:10.203Z",
            title: "WATCH: Geomagnetic Storm Category G1 Predicted",
            stormLevel: 1,
        });
        expect(watch.message).not.toContain("\r");
        expect(kAlert).toMatchObject({ kind: "alert", title: "ALERT: Geomagnetic K-index of 5", stormLevel: 1 });
    });

    it("detects cancelled watches", () => {
        const [alert] = parseAlerts([{
            product_id: "A20F",
            issue_datetime: "2026-12-04 10:00:00.000",
            message: bulletin("WATA20", "2026 Dec 04 1000 UTC", "CANCEL WATCH: Geomagnetic Storm Category G1 Predicted"),
        }]);

        expect(alert.kind).toBe("cancel");
    });

    it("returns an empty list when the answer is not an array", () => {
        expect(parseAlerts(null)).toEqual([]);
    });
});
