import { Dayjs } from "dayjs";
import { POLLEN_TYPES, PollenType } from "@services/airQuality/types/AirQualityData";
import { HourlyPoint, summarizeRange } from "@utils/hourlySeries.helper";
import { compareLevels, FactorLevel, getValueLevel, LevelThresholds, worseLevel } from "@utils/factorLevel.helper";

/** Daily mean pollen, grains/m³, from which a type counts as moderate / high */
export type PollenThresholds = Record<PollenType, LevelThresholds>;

/**
 * Starting point, not a medical norm. Pollen counts are daily means (as monitoring networks report them);
 * "moderate" is roughly where sensitive people start to react, "high" where most people allergic to
 * the plant have symptoms. Published values differ between studies and countries: for birch symptoms
 * start at about 10–80 grains/m³, for grass at about 10–50, for ragweed already at about 5–20.
 * Kept as a parameter of the helpers, so personal thresholds can replace it later.
 */
export const DEFAULT_POLLEN_THRESHOLDS: PollenThresholds = {
    alder: { moderate: 10, strong: 80 },
    birch: { moderate: 10, strong: 80 },
    olive: { moderate: 50, strong: 200 },
    grass: { moderate: 10, strong: 50 },
    mugwort: { moderate: 10, strong: 30 },
    ragweed: { moderate: 5, strong: 20 },
};

/** Less than one grain per m³ counts as no pollen of the type */
export const MIN_POLLEN = 1;

export type PollenSeries = Record<PollenType, HourlyPoint[]>;

export type PollenTypeDay = {
    type: PollenType;
    /** Daily mean, grains/m³ */
    mean: number;
    /** The day's highest hour, grains/m³ */
    peak: number;
    /** Epoch ms of the highest hour */
    peakHour: number;
    /** Level of the daily mean */
    level: FactorLevel;
};

export type DayPollen = {
    /** Local day, YYYY-MM-DD */
    day: string;
    /** Types with data for the day and some pollen (peak ≥ `MIN_POLLEN`), worst first */
    types: PollenTypeDay[];
    /** The worst type's level; null without data for the day */
    level: FactorLevel | null;
    /** The type that matters most: the highest level, then the highest share of its "high" threshold */
    main: PollenTypeDay | null;
};

/** Whether the location has a pollen forecast at all: the CAMS pollen forecast covers Europe only */
export const hasPollenData = (series: PollenSeries): boolean =>
    POLLEN_TYPES.some(type => series[type].length > 0);

/** Types with a value of at least `MIN_POLLEN` at any hour of the series: the ones worth a chart */
export const activePollenTypes = (series: PollenSeries): PollenType[] =>
    POLLEN_TYPES.filter(type => series[type].some(p => p.value >= MIN_POLLEN));

/** Pollen of one local day (`day` is any moment of it) */
export const calcDayPollen = (
    series: PollenSeries,
    day: Dayjs,
    thresholds: PollenThresholds = DEFAULT_POLLEN_THRESHOLDS,
): DayPollen => {
    const start = day.startOf("day").valueOf();
    const end = day.startOf("day").add(1, "day").valueOf();
    const withData = POLLEN_TYPES.flatMap((type): PollenTypeDay[] => {
        const summary = summarizeRange(series[type], start, end);
        if (!summary) return [];

        const peak = series[type].find(p => p.time >= start && p.time < end && p.value === summary.max)!;
        return [{
            type,
            mean: summary.mean,
            peak: summary.max,
            peakHour: peak.time,
            level: getValueLevel(summary.mean, thresholds[type]),
        }];
    });

    const share = (d: PollenTypeDay) => d.mean / thresholds[d.type].strong;
    const types = withData
        .filter(d => d.peak >= MIN_POLLEN)
        .sort((a, b) => compareLevels(b.level, a.level) || share(b) - share(a));

    return {
        day: day.startOf("day").format("YYYY-MM-DD"),
        types,
        level: withData.reduce<FactorLevel | null>((worst, d) => worseLevel(worst, d.level), null),
        main: types[0] ?? null,
    };
};

/** Today and tomorrow, by the local calendar of `now` */
export const calcPollenOutlook = (
    series: PollenSeries,
    now: Dayjs,
    thresholds: PollenThresholds = DEFAULT_POLLEN_THRESHOLDS,
): { today: DayPollen; tomorrow: DayPollen } => ({
    today: calcDayPollen(series, now, thresholds),
    tomorrow: calcDayPollen(series, now.add(1, "day"), thresholds),
});

/** Grains/m³: whole numbers, one decimal below 10: 4.26 -> "4.3", 123.4 -> "123" */
export const formatPollen = (value: number): string =>
    (value < 10 ? `${Math.round(value * 10) / 10}` : `${Math.round(value)}`);
