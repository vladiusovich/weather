import dayjs from "dayjs";
import HealthStatisticStore from "../store/HealthStatisticStore";
import DiaryStatisticService from "../service/DiaryStatisticService";
import GeoMagneticService from "@services/geoMagnetic/geoMagneticService";
import { UnitOfWork } from "@db/repositories/unitOfWork";

// Lets the request started by a store action finish
const flush = () => new Promise(resolve => setTimeout(resolve, 0));

const daysAgo = (n: number) => dayjs().subtract(n, "day").hour(12).toISOString();

const records = [
    {
        id: "1",
        date: daysAgo(10),
        diaryHistoryRecordsToSymptoms: [
            { strengthOfPain: 8, symptom: { id: "h", name: "Headache" } },
        ],
    },
    // "feeling good" notes
    { id: "2", date: daysAgo(1), diaryHistoryRecordsToSymptoms: [] },
    { id: "3", date: daysAgo(0), diaryHistoryRecordsToSymptoms: [] },
];

const createStore = (geoFetch = jest.fn()) => {
    const unitOfWork = {
        diaryStatisticRepository: { getAll: jest.fn().mockResolvedValue(records) },
    } as unknown as UnitOfWork;

    const healthStatisticStore = new HealthStatisticStore({
        diaryStatisticService: new DiaryStatisticService(unitOfWork),
        geoMagneticService: { fetch: geoFetch } as unknown as GeoMagneticService,
    });

    return { healthStatisticStore, geoFetch };
};

describe("DiaryStatisticService", () => {
    it("keeps 'feeling good' notes and sorts by date", async () => {
        const { healthStatisticStore } = createStore();
        await healthStatisticStore.fetch();

        expect(healthStatisticStore.notes.map(n => n.id)).toEqual(["1", "2", "3"]);
        expect(healthStatisticStore.notes[0].symptoms).toEqual([{ id: "h", name: "Headache", strengthOfPain: 8 }]);
    });
});

describe("HealthStatisticStore", () => {
    it("shows the recovery as a weekly 'better' trend", async () => {
        const { healthStatisticStore } = createStore();
        await healthStatisticStore.fetch();

        expect(healthStatisticStore.overallSeries.map(i => i.value)).toEqual([8, 0, 0]);
        expect(healthStatisticStore.weekTrend.direction).toBe("better");
    });

    it("filters the charts by the selected period", async () => {
        const { healthStatisticStore } = createStore();
        await healthStatisticStore.fetch();

        healthStatisticStore.setPeriod("week");
        expect(healthStatisticStore.visibleOverallSeries).toHaveLength(2);
        expect(healthStatisticStore.symptoms[0].series.map(i => i.value)).toEqual([0, 0]);

        healthStatisticStore.setPeriod("month");
        expect(healthStatisticStore.visibleOverallSeries).toHaveLength(3);
    });

    it("does not load Kp until the overlay is turned on", async () => {
        const geoFetch = jest.fn().mockResolvedValue({
            datetime: [daysAgo(1), daysAgo(0)],
            Kp: [3, 5.3],
            meta: { source: "", license: "" },
        });
        const { healthStatisticStore } = createStore(geoFetch);
        await healthStatisticStore.fetch();

        expect(healthStatisticStore.showKpOverlay).toBe(false);
        expect(geoFetch).not.toHaveBeenCalled();

        healthStatisticStore.setShowKpOverlay(true);
        await flush();

        expect(geoFetch).toHaveBeenCalledTimes(1);
        expect(geoFetch.mock.calls[0][0]).toMatchObject({ index: "Kp" });
        expect(healthStatisticStore.visibleKp.map(i => i.value)).toEqual([3, 5.3]);
    });

    it("does not refetch Kp for a range it already has", async () => {
        const geoFetch = jest.fn().mockResolvedValue({ datetime: [], Kp: [], meta: { source: "", license: "" } });
        const { healthStatisticStore } = createStore(geoFetch);
        await healthStatisticStore.fetch();

        healthStatisticStore.setShowKpOverlay(true);
        healthStatisticStore.fetchKp(); // a second call while the first request is in flight
        await flush();
        healthStatisticStore.setPeriod("week");
        await flush();

        expect(geoFetch).toHaveBeenCalledTimes(1);
    });

    it("keeps the error of a failed Kp request", async () => {
        jest.spyOn(console, "warn").mockImplementation(() => { });
        const { healthStatisticStore } = createStore(jest.fn().mockRejectedValue(new Error("offline")));
        await healthStatisticStore.fetch();

        healthStatisticStore.setShowKpOverlay(true);
        await flush();

        expect(healthStatisticStore.kpError).toBeInstanceOf(Error);
        expect(healthStatisticStore.isKpLoading).toBe(false);
    });

    it("loads Kp for the whole diary when the storm analysis is on", async () => {
        const geoFetch = jest.fn().mockResolvedValue({ datetime: [], Kp: [], meta: { source: "", license: "" } });
        const { healthStatisticStore } = createStore(geoFetch);

        // the week starts later than the diary, so the diary decides the range
        healthStatisticStore.setPeriod("week");
        // turned on before the notes arrive: waits for them instead of fetching a wrong range
        healthStatisticStore.setShowStormImpact(true);
        expect(geoFetch).not.toHaveBeenCalled();

        await healthStatisticStore.fetch();
        await flush();

        expect(geoFetch).toHaveBeenCalledTimes(1);
        // the first note is 10 days ago, plus 2 days for storms right before it
        const expectedStart = dayjs().subtract(12, "day").startOf("day").utc().format("YYYY-MM-DDTHH:mm:ss[Z]");
        expect(geoFetch.mock.calls[0][0].start).toBe(expectedStart);
    });

    it("compares pain on storm days with calm days", async () => {
        const geoFetch = jest.fn().mockResolvedValue({
            datetime: [daysAgo(10), daysAgo(1), daysAgo(0)],
            Kp: [6, 1, 2],
            meta: { source: "", license: "" },
        });
        const { healthStatisticStore } = createStore(geoFetch);
        await healthStatisticStore.fetch();

        healthStatisticStore.setShowStormImpact(true);
        await flush();

        const impact = healthStatisticStore.stormImpact;
        expect(impact.lags[0]).toMatchObject({ average: 8, days: 1 });
        expect(impact.calm).toMatchObject({ average: 0, days: 2 });
        expect(impact.stormDays).toBe(1);
    });
});
