import { DbContextType } from "@db/index";
import { generateUUID } from "@utils/generateUUID";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";

export interface DiaryNotesSeedOptions {
    /** How many days back from today the notes are spread over */
    days?: number;
    /** Min/max notes per day; a day may get 0 notes when min is 0 */
    minPerDay?: number;
    maxPerDay?: number;
    /** Share (0–1) of notes saved as "feeling good" — without symptoms */
    goodChance?: number;
    /** Max symptoms in one note */
    maxSymptoms?: number;
    /** Pain range, 1–10 in the form */
    minPain?: number;
    maxPain?: number;
    /** Share (0–1) of notes that get a comment */
    commentChance?: number;
    /** Wipe all existing diary notes before seeding */
    clear?: boolean;
    /** Same seed → same data; omit for random */
    seed?: number;
}

export interface DiaryNotesSeedResult {
    notes: number;
    links: number;
    from: string;
    to: string;
}

const DEFAULTS: Required<Omit<DiaryNotesSeedOptions, "seed">> = {
    days: 90,
    minPerDay: 0,
    maxPerDay: 2,
    goodChance: 0.25,
    maxSymptoms: 3,
    minPain: 1,
    maxPain: 10,
    commentChance: 0.4,
    clear: false,
};

const COMMENTS = [
    "Bad sleep",
    "Weather changed suddenly",
    "Took a painkiller",
    "Long day at work",
    "Felt better after a walk",
    "Rainy and windy",
    "Too much coffee",
    "Headache since the morning",
    "Pain went away in the evening",
    "Stayed at home",
];

/** Small seedable PRNG (mulberry32), so a given `seed` reproduces the same data */
const createRandom = (seed: number) => {
    let a = seed >>> 0;

    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Test diary notes. Not part of the startup seeds — run it by hand in dev
 * (see `src/appInit/devTools.ts`).
 */
export class DiaryNotesSeed {
    public readonly name = "DiaryNotes";

    constructor(private ctx: DbContextType) { }

    async run(options: DiaryNotesSeedOptions = {}): Promise<DiaryNotesSeedResult> {
        const opts = { ...DEFAULTS, ...options };
        const days = Math.max(1, Math.floor(opts.days));
        const minPerDay = Math.max(0, Math.floor(opts.minPerDay));
        const maxPerDay = Math.max(minPerDay, Math.floor(opts.maxPerDay));
        const minPain = clamp(Math.floor(opts.minPain), 1, 10);
        const maxPain = clamp(Math.floor(opts.maxPain), minPain, 10);

        const random = createRandom(options.seed ?? Date.now());
        const randInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

        const { symptomRepository } = this.ctx.unitOfWork;
        const symptoms = await symptomRepository.getAll();

        if (symptoms.length === 0) {
            throw new Error("No symptoms in DB — run the symptoms seed first");
        }

        const maxSymptoms = clamp(Math.floor(opts.maxSymptoms), 1, symptoms.length);
        const notes: DiaryHistoryItem[] = [];

        for (let dayOffset = days - 1; dayOffset >= 0; dayOffset--) {
            const perDay = randInt(minPerDay, maxPerDay);

            for (let n = 0; n < perDay; n++) {
                const date = new Date();
                date.setDate(date.getDate() - dayOffset);
                date.setHours(randInt(7, 22), randInt(0, 59), 0, 0);

                // today's notes must not land in the future
                if (date.getTime() > Date.now()) {
                    date.setTime(Date.now() - randInt(1, 60) * 60_000);
                }

                const isGood = random() < opts.goodChance;
                const picked = isGood
                    ? []
                    : [...symptoms]
                        .sort(() => random() - 0.5)
                        .slice(0, randInt(1, maxSymptoms))
                        .map((s) => ({ id: s.id, name: s.name, strengthOfPain: randInt(minPain, maxPain) }));

                notes.push({
                    id: generateUUID(),
                    date: date.toISOString(),
                    comment: random() < opts.commentChance ? COMMENTS[randInt(0, COMMENTS.length - 1)] : "",
                    symptoms: picked,
                });
            }
        }

        await this.ctx.unitOfWork.withTransaction(async (uow) => {
            if (opts.clear) {
                await uow.diaryHistoryRepository.deleteAll();
            }

            await uow.diaryHistoryRepository.createRange(notes);
        });

        const sorted = notes.map((n) => n.date).sort();

        return {
            notes: notes.length,
            links: notes.reduce((sum, n) => sum + n.symptoms.length, 0),
            from: sorted[0] ?? "-",
            to: sorted[sorted.length - 1] ?? "-",
        };
    }
}
