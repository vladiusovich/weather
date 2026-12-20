import dayjs from "dayjs";
import HealthStatisticStore from "../store/HealthStatisticStore";
import GeoMagneticService from "@services/geoMagnetic/geoMagneticService";
import DiaryHistoryStore from "@store/diary/DiaryHistoryStore";
import DiaryHistoryService from "@services/diary/diaryHistoryService";
import { DiaryHistoryItem } from "@domain/diary/types";

// Lets the request started by a store action finish
const flush = () => new Promise(resolve => setTimeout(resolve, 0));

const daysAgo = (n: number) => dayjs().subtract(n, "day").hour(12).toISOString();

const note = (id: string, date: string, symptoms: DiaryHistoryItem["symptoms"] = []): DiaryHistoryItem =>
    ({ id, date, comment: null, symptoms });

// newest first, like the diary store keeps them; notes without symptoms are "feeling good"
const diaryNotes = [
    note("3", daysAgo(0)),
    note("2", daysAgo(1)),
    note("1", daysAgo(10), [{ id: "h", name: "Headache", strengthOfPain: 8 }]),
];

const createStore = (geoFetch = jest.fn()) => {
    const getHistory = jest.fn(async () => diaryNotes);
    const diaryHistoryStore = new DiaryHistoryStore({
        getHistory,
        addNote: jest.fn(),
    } as unknown as DiaryHistoryService);

    const healthStatisticStore = new HealthStatisticStore({
        diaryHistoryStore,
        geoMagneticService: { fetch: geoFetch } as unknown as GeoMagneticService,
    });

    return { healthStatisticStore, diaryHistoryStore, getHistory, geoFetch };
};

describe("HealthStatisticStore", () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe("notes of the diary", () => {
        it("is loading until the notes are read", async () => {
            const { healthStatisticStore } = createStore();
            // before the first refresh too: "no data" must not flash
            expect(healthStatisticStore.isLoading).toBe(true);

            const promise = healthStatisticStore.refresh();
            expect(healthStatisticStore.isLoading).toBe(true);
            await promise;

            expect(healthStatisticStore.isLoading).toBe(false);
            expect(healthStatisticStore.hasData).toBe(true);
        });

        it("doesn't read the DB again when the diary store has the notes", async () => {
            const { healthStatisticStore, diaryHistoryStore, getHistory } = createStore();
            await diaryHistoryStore.fetch();

            await healthStatisticStore.refresh();
            await healthStatisticStore.refresh();

            expect(getHistory).toHaveBeenCalledTimes(1);
            expect(healthStatisticStore.overallSeries).toHaveLength(3);
        });

        it("follows a note added to the diary", async () => {
            const { healthStatisticStore, diaryHistoryStore, getHistory } = createStore();
            await healthStatisticStore.refresh();

            const added = note("4", daysAgo(2), [{ id: "h", name: "Headache", strengthOfPain: 4 }]);
            getHistory.mockResolvedValue([...diaryNotes, added]);
            await diaryHistoryStore.addNote(added);
            await flush();

            expect(healthStatisticStore.overallSeries.map(i => i.value)).toEqual([8, 4, 0, 0]);
        });

        it("reports a failed first read and recovers on a retry", async () => {
            jest.spyOn(console, "warn").mockImplementation(() => { });
            const { healthStatisticStore, getHistory } = createStore();
            const error = new Error("DB is locked");
            getHistory.mockRejectedValueOnce(error);

            await expect(healthStatisticStore.refresh()).resolves.toBeUndefined();
            expect(healthStatisticStore.error).toBe(error);
            expect(healthStatisticStore.isLoading).toBe(false);

            await healthStatisticStore.refresh();
            expect(healthStatisticStore.error).toBeNull();
            expect(healthStatisticStore.hasData).toBe(true);
        });

        it("keeps the statistic when a reload fails, and reads the notes on the next visit", async () => {
            jest.spyOn(console, "warn").mockImplementation(() => { });
            const { healthStatisticStore, diaryHistoryStore, getHistory } = createStore();
            await healthStatisticStore.refresh();

            getHistory.mockRejectedValueOnce(new Error("DB is locked"));
            await diaryHistoryStore.fetch();

            expect(healthStatisticStore.error).toBeNull();
            expect(healthStatisticStore.overallSeries).toHaveLength(3);

            await healthStatisticStore.refresh();
            expect(getHistory).toHaveBeenCalledTimes(3);
        });
    });

    it("shows the recovery as a weekly 'better' trend", async () => {
        const { healthStatisticStore } = createStore();
        await healthStatisticStore.refresh();

        expect(healthStatisticStore.overallSeries.map(i => i.value)).toEqual([8, 0, 0]);
        expect(healthStatisticStore.weekTrend.direction).toBe("better");
    });

    it("filters the charts by the selected period", async () => {
        const { healthStatisticStore } = createStore();
        await healthStatisticStore.refresh();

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
        await healthStatisticStore.refresh();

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
        await healthStatisticStore.refresh();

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
        await healthStatisticStore.refresh();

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

        await healthStatisticStore.refresh();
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
        await healthStatisticStore.refresh();

        healthStatisticStore.setShowStormImpact(true);
        await flush();

        const impact = healthStatisticStore.stormImpact;
        expect(impact.lags[0]).toMatchObject({ average: 8, days: 1 });
        expect(impact.calm).toMatchObject({ average: 0, days: 2 });
        expect(impact.stormDays).toBe(1);
    });
});
