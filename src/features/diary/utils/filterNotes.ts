import dayjs from "dayjs";
import { DiaryHistoryItem, Symptom } from "@appTypes/diary/DiaryHistoryItem";
import { DiaryDayRange, DiaryFilter, DiaryFilterPeriod, NO_SYMPTOMS_ID } from "@appTypes/diary/DiaryFilter";
import { DATE_FORMAT } from "@utils/datetime.helper";

const DAY_FORMAT = "YYYY-MM-DD";

export const FILTER_PERIOD_DAYS: Record<Exclude<DiaryFilterPeriod, "all" | "custom">, number> = {
    week: 7,
    month: 30,
    quarter: 90,
};

export const toDayKey = (date: dayjs.ConfigType): string => dayjs(date).format(DAY_FORMAT);

/** Days the period covers, both ends included; null when it doesn't limit the dates */
export const getPeriodRange = (
    period: DiaryFilterPeriod,
    range: DiaryDayRange | null,
    now: Date = new Date(),
): DiaryDayRange | null => {
    if (period === "all") return null;
    if (period === "custom") return range && (range.from || range.to) ? range : null;
    return {
        from: dayjs(now).subtract(FILTER_PERIOD_DAYS[period] - 1, "day").format(DAY_FORMAT),
        to: toDayKey(now),
    };
};

/**
 * A custom period from the "from" and "to" fields: days swapped if given in reverse,
 * null when neither is set (then it limits nothing).
 */
export const normalizeDayRange = (from?: dayjs.ConfigType, to?: dayjs.ConfigType): DiaryDayRange | null => {
    const a = from && dayjs(from).isValid() ? toDayKey(from) : null;
    const b = to && dayjs(to).isValid() ? toDayKey(to) : null;
    if (!a && !b) return null;
    if (a && b && a > b) return { from: b, to: a };
    return { from: a, to: b };
};

export interface FilterNotesOptions {
    now?: Date;
    /** Name of a symptom as the user sees it (seeded symptoms are translated) */
    getSymptomLabel?: (s: Symptom) => string;
    /** What a note without symptoms is called in the list, so the search finds it too */
    noSymptomsLabel?: string;
}

const normalize = (s: string) => s.trim().toLocaleLowerCase();

/** Everything the search looks at: symptom names (stored and shown) and the comment; not the date */
const getSearchText = (item: DiaryHistoryItem, options: FilterNotesOptions): string => {
    const parts: string[] = [item.comment ?? ""];

    if (item.symptoms.length === 0) {
        parts.push(options.noSymptomsLabel ?? "");
    }

    item.symptoms.forEach((s) => {
        parts.push(s.name);
        if (options.getSymptomLabel) parts.push(options.getSymptomLabel(s));
    });

    return parts.join("\n").toLocaleLowerCase();
};

/**
 * Notes matching every criterion of the filter, in the incoming order.
 * Returns `items` itself when the filter is empty, so memoized consumers see no change.
 */
export const filterNotes = (
    items: DiaryHistoryItem[],
    filter: DiaryFilter,
    options: FilterNotesOptions = {},
): DiaryHistoryItem[] => {
    const range = getPeriodRange(filter.period, filter.range, options.now);
    const symptomIds = new Set(filter.symptomIds);
    const query = normalize(filter.query);

    if (!range && symptomIds.size === 0 && !query) {
        return items;
    }

    return items.filter((item) => {
        if (range) {
            const day = toDayKey(item.date);
            if ((range.from && day < range.from) || (range.to && day > range.to)) return false;
        }

        if (symptomIds.size > 0) {
            const matches = item.symptoms.length === 0
                ? symptomIds.has(NO_SYMPTOMS_ID)
                : item.symptoms.some((s) => symptomIds.has(s.id));
            if (!matches) return false;
        }

        if (query && !getSearchText(item, options).includes(query)) {
            return false;
        }

        return true;
    });
};

export interface NoteSymptomOption {
    id: string;
    name: string;
    code?: string;
    /** Number of notes that mention it */
    count: number;
}

/**
 * Symptoms that occur in the notes, most frequent first: only these can match a filter.
 * Hidden symptoms are included, because old notes still have them.
 * Notes without symptoms become the NO_SYMPTOMS_ID option.
 */
export const collectNoteSymptoms = (items: DiaryHistoryItem[]): NoteSymptomOption[] => {
    const byId = new Map<string, NoteSymptomOption>();

    const count = (id: string, name: string, code?: string) => {
        const option = byId.get(id);
        if (option) {
            option.count += 1;
        } else {
            byId.set(id, { id, name, code, count: 1 });
        }
    };

    items.forEach((item) => {
        if (item.symptoms.length === 0) {
            count(NO_SYMPTOMS_ID, "");
        }
        item.symptoms.forEach((s) => count(s.id, s.name, s.code ?? undefined));
    });

    return [...byId.values()].sort((a, b) => b.count - a.count);
};

/**
 * Symptoms shown in the filter without opening the full list: the most frequent ones,
 * plus every selected one, so a choice made in the full list stays visible.
 */
export const pickShownSymptoms = (
    options: NoteSymptomOption[],
    selectedIds: string[],
    limit: number,
): NoteSymptomOption[] => {
    const selected = new Set(selectedIds);
    return options.filter((o, index) => index < limit || selected.has(o.id));
};

/** Options whose shown name contains the query, case ignored */
export const searchSymptomOptions = (
    options: NoteSymptomOption[],
    query: string,
    getLabel: (o: NoteSymptomOption) => string,
): NoteSymptomOption[] => {
    const q = normalize(query);
    if (!q) return options;
    return options.filter((o) => getLabel(o).toLocaleLowerCase().includes(q) || o.name.toLocaleLowerCase().includes(q));
};

export interface DayRangeTexts {
    /** "since 02/11/2026" */
    since: (date: string) => string;
    /** "until 30/11/2026" */
    until: (date: string) => string;
}

/**
 * "02/11/2026 – 30/11/2026", one date for a single day, "since …" / "until …" for an open side
 * (same date format as the notes)
 */
export const formatDayRange = (range: DiaryDayRange, texts: DayRangeTexts, format: string = DATE_FORMAT): string => {
    // a day key is parsed in local time, so the date never shifts with the timezone
    const from = range.from ? dayjs(range.from).format(format) : null;
    const to = range.to ? dayjs(range.to).format(format) : null;

    if (from && to) return from === to ? from : `${from} – ${to}`;
    if (from) return texts.since(from);
    if (to) return texts.until(to);
    return "";
};
