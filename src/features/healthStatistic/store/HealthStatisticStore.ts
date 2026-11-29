import { makeAutoObservable, runInAction } from "mobx";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import GeoMagneticService from "@services/geoMagnetic/geoMagneticService";
import DiaryStatisticService from "../service/DiaryStatisticService";
import { DiaryHealthItem } from "../types/DiaryHealthItem";
import {
    DailyValue,
    StatisticPeriod,
    SymptomStatistic,
    Trend,
} from "../types/DiaryHealthStatisticItem";
import {
    aggregateDailyMax,
    buildOverallSeries,
    buildSymptomSeries,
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
    public notes: DiaryHealthItem[] = [];
    public isLoading: boolean = false;
    public error: unknown = null;

    public period: StatisticPeriod = "month";
    /** "Today" for all computations; refreshed on every fetch */
    public now: Date = new Date();

    public showKpOverlay: boolean = false;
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
        return buildOverallSeries(this.notes);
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

        if (this.showKpOverlay) {
            this.fetchKp();
        }
    }

    public setShowKpOverlay(value: boolean) {
        this.showKpOverlay = value;

        if (value) {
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

            if (this.showKpOverlay) {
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

    /** Loads Kp for the visible range from the GFZ archive */
    async fetchKp() {
        const fromDay = this.startDay;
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
