import { makeAutoObservable, runInAction } from "mobx";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import GeoMagneticService from "@services/geoMagnetic/geoMagneticService";
import DiaryHistoryStore from "@store/diary/DiaryHistoryStore";
import { buildDailyPain, PainNote } from "@domain/diary/dailyPain";
import { DailyValue } from "@domain/time/dailySeries";
import { toDayKey } from "@domain/time/localDay";
import {
    StatisticPeriod,
    StormImpact,
    SymptomStatistic,
    Trend,
} from "../types/DiaryHealthStatisticItem";
import {
    aggregateDailyMax,
    buildSymptomSeries,
    calcStormImpact,
    calcTrend,
    filterFromDay,
    getPeriodStartDay,
    listSymptoms,
    PERIOD_DAYS,
} from "../utils/statistic.utils";

type ConstructorArgsType = {
    diaryHistoryStore: DiaryHistoryStore;
    geoMagneticService: GeoMagneticService;
};

dayjs.extend(utc);

const toGfzDate = (d: dayjs.Dayjs) => d.utc().format("YYYY-MM-DDTHH:mm:ss[Z]");

class HealthStatisticStore {
    // Every field needs an initializer: Babel strips bare declarations,
    // so makeAutoObservable would not see them and the UI would not react
    public period: StatisticPeriod = "month";
    /** "Today" for all computations; updated on every visit of the screen */
    public now: Date = new Date();

    public showKpOverlay: boolean = false;
    /** The "wellbeing and storms" card needs Kp for the whole diary, not only the visible period */
    public showStormImpact: boolean = false;
    public kp: DailyValue[] = [];
    public isKpLoading: boolean = false;
    public kpError: unknown = null;
    /** First day the loaded Kp covers, to avoid refetching a range we already have */
    private kpLoadedFromDay: string | null = null;
    /** First day of the Kp request in flight */
    private kpPendingFromDay: string | null = null;
    private kpRequestId: number = 0;

    constructor(protected args: ConstructorArgsType) {
        // Dependencies are not state of this store: keep them out of its MobX annotations
        makeAutoObservable<HealthStatisticStore, "args">(this, {
            args: false,
        });
    }

    /**
     * All notes of the diary. "Feeling good" notes (without symptoms) are kept:
     * the statistic counts them as pain = 0, otherwise the charts show only bad days.
     */
    public get notes(): PainNote[] {
        return this.args.diaryHistoryStore.data;
    }

    /** The notes have not been read yet */
    public get isLoading(): boolean {
        const { isLoaded, error } = this.args.diaryHistoryStore;
        return !isLoaded && error === null;
    }

    /** Only while there are no notes to show: the ones read before stay after a failed reload */
    public get error(): unknown {
        const { isLoaded, error } = this.args.diaryHistoryStore;
        return isLoaded ? null : error;
    }

    public get hasData() {
        return this.notes.length > 0;
    }

    public get overallSeries(): DailyValue[] {
        return buildDailyPain(this.notes);
    }

    /** First day shown on the charts */
    public get startDay(): string {
        return getPeriodStartDay(this.period, this.overallSeries, this.now);
    }

    /** X range of the charts: from the start of the first day to the end of today */
    public get xDomain(): [Date, Date] {
        return [
            dayjs(this.startDay).startOf("day").toDate(),
            dayjs(this.now).endOf("day").toDate(),
        ];
    }

    public get visibleOverallSeries(): DailyValue[] {
        return filterFromDay(this.overallSeries, this.startDay);
    }

    /** First day Kp is needed from: the visible period, or the whole diary for the storm analysis */
    public get kpFromDay(): string {
        const firstNoteDay = this.overallSeries[0]?.day;
        if (!this.showStormImpact || !firstNoteDay) return this.startDay;

        // 2 more days: a note can follow a storm that was before the first note
        const analysisStart = toDayKey(dayjs(firstNoteDay).subtract(2, "day"));
        return analysisStart < this.startDay ? analysisStart : this.startDay;
    }

    public get stormImpact(): StormImpact {
        return calcStormImpact(this.overallSeries, this.kp);
    }

    private get needsKp(): boolean {
        return this.showKpOverlay || this.showStormImpact;
    }

    public get visibleKp(): DailyValue[] {
        return filterFromDay(this.kp, this.startDay);
    }

    public get weekTrend(): Trend {
        return calcTrend(this.overallSeries, PERIOD_DAYS.week, this.now);
    }

    public get monthTrend(): Trend {
        return calcTrend(this.overallSeries, PERIOD_DAYS.month, this.now);
    }

    public get symptoms(): SymptomStatistic[] {
        return listSymptoms(this.notes).map((s) => {
            const series = buildSymptomSeries(this.notes, s.id);

            return {
                ...s,
                series: filterFromDay(series, this.startDay),
                weekTrend: calcTrend(series, PERIOD_DAYS.week, this.now),
            };
        });
    }

    public setPeriod(period: StatisticPeriod) {
        this.period = period;

        if (this.needsKp) {
            this.fetchKp();
        }
    }

    public setShowKpOverlay(value: boolean) {
        this.showKpOverlay = value;

        if (value) {
            this.fetchKp();
        }
    }

    public setShowStormImpact(value: boolean) {
        this.showStormImpact = value;

        // without notes the range is unknown yet; refresh() will load Kp once they arrive
        if (value && this.hasData) {
            this.fetchKp();
        }
    }

    /** For every visit of the screen. Reads the notes only if the diary store doesn't have the latest ones. Never rejects */
    async refresh() {
        this.now = new Date();

        const { diaryHistoryStore } = this.args;
        if (!diaryHistoryStore.isLoaded || diaryHistoryStore.isLoading || diaryHistoryStore.error !== null) {
            await diaryHistoryStore.fetch();
        }

        // the range of Kp depends on the notes
        if (this.needsKp && this.hasData) {
            this.fetchKp();
        }
    }

    /** Loads Kp from `kpFromDay` till now from the GFZ archive */
    async fetchKp() {
        const fromDay = this.kpFromDay;
        if (this.kpLoadedFromDay !== null && this.kpLoadedFromDay <= fromDay && !this.kpError) {
            return;
        }
        if (this.kpPendingFromDay !== null && this.kpPendingFromDay <= fromDay) {
            return;
        }

        const requestId = ++this.kpRequestId;
        runInAction(() => {
            this.kpPendingFromDay = fromDay;
            this.isKpLoading = true;
            this.kpError = null;
        });

        try {
            const data = await this.args.geoMagneticService.fetch({
                start: toGfzDate(dayjs(fromDay).startOf("day")),
                end: toGfzDate(dayjs()),
                index: "Kp",
            });

            if (requestId !== this.kpRequestId) return;

            runInAction(() => {
                this.kp = aggregateDailyMax(data?.datetime ?? [], data?.Kp ?? []);
                this.kpLoadedFromDay = fromDay;
            });
        } catch (e) {
            if (requestId !== this.kpRequestId) return;
            console.warn("HealthStatisticStore: failed to load Kp", e);

            runInAction(() => {
                this.kpError = e;
            });
        } finally {
            if (requestId === this.kpRequestId) {
                runInAction(() => {
                    this.isKpLoading = false;
                    this.kpPendingFromDay = null;
                });
            }
        }
    }
}

export default HealthStatisticStore;
