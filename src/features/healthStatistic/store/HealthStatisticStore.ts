import { makeAutoObservable, runInAction } from "mobx";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import GeoMagneticService from "@services/geoMagnetic/geoMagneticService";
import { buildDailyPain, PainNote } from "@domain/diary/dailyPain";
import { DailyValue } from "@domain/time/dailySeries";
import { toDayKey } from "@domain/time/localDay";
import DiaryStatisticService from "../service/DiaryStatisticService";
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
    diaryStatisticService: DiaryStatisticService;
    geoMagneticService: GeoMagneticService;
};

dayjs.extend(utc);

const toGfzDate = (d: dayjs.Dayjs) => d.utc().format("YYYY-MM-DDTHH:mm:ss[Z]");

class HealthStatisticStore {
    // Every field needs an initializer: Babel strips bare declarations,
    // so makeAutoObservable would not see them and the UI would not react
    public notes: PainNote[] = [];
    public isLoading: boolean = false;
    public error: unknown = null;

    public period: StatisticPeriod = "month";
    /** "Today" for all computations; refreshed on every fetch */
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
        // Services are not state: keep them out of MobX
        makeAutoObservable<HealthStatisticStore, "args">(this, {
            args: false,
        });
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

        // without notes the range is unknown yet; fetch() will load Kp once they arrive
        if (value && this.hasData) {
            this.fetchKp();
        }
    }

    async fetch() {
        runInAction(() => {
            this.isLoading = true;
            this.error = null;
        });

        try {
            const notes = await this.args.diaryStatisticService.getDiaryData();

            runInAction(() => {
                this.notes = notes;
                this.now = new Date();
            });

            if (this.needsKp) {
                this.fetchKp();
            }
        } catch (e) {
            console.warn("HealthStatisticStore: failed to load statistic", e);

            runInAction(() => {
                this.error = e;
            });
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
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
