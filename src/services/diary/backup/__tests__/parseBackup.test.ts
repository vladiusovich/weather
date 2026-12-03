import { parseBackup } from "../format/parseBackup";
import { MIGRATIONS } from "../format/migrations";
import { BackupError, BackupErrorCode } from "../format/backupError";
import { BACKUP_FORMAT, CURRENT_FORMAT_VERSION } from "../format/types";
import { buildBackup } from "../buildBackup";

/** Fixture files by version; add backup.v<N>.json here when the format gets version N */
const FIXTURES: Record<number, unknown> = {
    1: require("./fixtures/backup.v1.json"),
};

const fixture = (version: number) => {
    if (!FIXTURES[version]) {
        throw new Error(`No fixture for backup format v${version}`);
    }
    return JSON.stringify(FIXTURES[version]);
};

const VERSIONS = Array.from({ length: CURRENT_FORMAT_VERSION }, (_, i) => i + 1);

const envelope = (data: unknown, formatVersion: unknown = 1) =>
    JSON.stringify({ format: BACKUP_FORMAT, formatVersion, exportedAt: "2026-12-03T00:00:00.000Z", data });

const validData = () => ({
    symptoms: [{ id: "s1", name: "Headache", isHidden: false }],
    notes: [{ id: "n1", date: "2026-11-28T08:30:00.000Z", comment: "hi", symptoms: [{ symptomId: "s1", strength: 5 }] }],
});

const expectCode = (text: string, code: BackupErrorCode) => {
    try {
        parseBackup(text);
    } catch (e) {
        expect(e).toBeInstanceOf(BackupError);
        expect((e as BackupError).code).toBe(code);
        return;
    }
    throw new Error(`Expected BackupError "${code}"`);
};

describe("backup format versions", () => {
    it("has a migration step for every version below the current one", () => {
        expect(MIGRATIONS).toHaveLength(CURRENT_FORMAT_VERSION - 1);
    });

    // A file of every released version must stay importable. Never delete a fixture:
    // when the format gets a new version, add backup.v<N>.json written by that version.
    it.each(VERSIONS)("reads a v%i backup into the current format", (version) => {
        const backup = parseBackup(fixture(version));

        expect(backup.formatVersion).toBe(CURRENT_FORMAT_VERSION);
        expect(backup.data.notes.length).toBeGreaterThan(0);
        expect(backup.data.symptoms.length).toBeGreaterThan(0);
    });

    it("reads the v1 fixture completely", () => {
        const backup = parseBackup(fixture(1));

        expect(backup.appVersion).toBe("1.0.0");
        expect(backup.data.symptoms).toContainEqual({
            id: "0b6f1c1e-1111-4a5b-9c1d-000000000003", name: "Knee pain", isHidden: true,
        });
        expect(backup.data.notes[0]).toEqual({
            id: "7d2a9e40-2222-4c6d-8e1f-000000000001",
            date: "2026-11-28T08:30:00.000Z",
            comment: "Rainy and windy",
            symptoms: [
                { symptomId: "0b6f1c1e-1111-4a5b-9c1d-000000000001", strength: 6 },
                { symptomId: "0b6f1c1e-1111-4a5b-9c1d-000000000003", strength: 3 },
            ],
        });
    });

    it("survives a round trip through the file", () => {
        const backup = buildBackup(
            [{ id: "s1", name: "Headache", isHidden: true }],
            [{
                id: "n1",
                date: "2026-11-28T08:30:00.000Z",
                comment: null,
                diaryHistoryRecordsToSymptoms: [{ symptomId: "s1", strengthOfPain: 4 }],
            }],
            new Date("2026-12-03T10:00:00.000Z"),
            "1.2.3",
        );

        expect(parseBackup(JSON.stringify(backup))).toEqual(backup);
    });
});

describe("migrations", () => {
    const v1 = { notes: [{ strength: 2 }] };
    const migrations = [
        (d: any) => ({ notes: d.notes.map((n: any) => ({ pain: n.strength })) }),
        (d: any) => ({ notes: d.notes.map((n: any) => ({ pain: n.pain, extra: true })) }),
    ];

    it("runs every step from the file's version up to the current one", () => {
        const step1 = jest.fn(migrations[0]);
        const step2 = jest.fn(migrations[1]);

        // the result doesn't fit the real current schema: only the chain is checked here
        expect(() => parseBackup(envelope(v1, 1), { currentVersion: 3, migrations: [step1, step2] }))
            .toThrow(BackupError);
        expect(step1).toHaveBeenCalledWith(v1);
        expect(step2).toHaveBeenCalledWith({ notes: [{ pain: 2 }] });
    });

    it("starts from the file's own version", () => {
        const step1 = jest.fn(migrations[0]);
        const step2 = jest.fn(migrations[1]);

        expect(() => parseBackup(envelope({ notes: [{ pain: 1 }] }, 2), { currentVersion: 3, migrations: [step1, step2] }))
            .toThrow(BackupError);
        expect(step1).not.toHaveBeenCalled();
        expect(step2).toHaveBeenCalled();
    });

    it("reports a failing step as a damaged backup", () => {
        const broken = () => { throw new TypeError("notes is undefined"); };

        try {
            parseBackup(envelope({}, 1), { currentVersion: 2, migrations: [broken] });
            throw new Error("should have failed");
        } catch (e) {
            expect((e as BackupError).code).toBe("corrupted");
        }
    });
});

describe("rejects files it can't import", () => {
    it("not JSON", () => expectCode("hello", "invalidFile"));
    it("JSON of something else", () => expectCode(JSON.stringify({ notes: [] }), "notBackup"));
    it("no format version", () => expectCode(envelope(validData(), null), "notBackup"));
    it("broken format version", () => expectCode(envelope(validData(), "1"), "notBackup"));

    it("a backup from a newer app", () => {
        expectCode(envelope(validData(), CURRENT_FORMAT_VERSION + 1), "newerVersion");
    });

    it.each([
        ["data is missing", undefined],
        ["notes is not a list", { symptoms: [], notes: {} }],
        ["a symptom without a name", { symptoms: [{ id: "s1", name: " " }], notes: [] }],
        ["a repeated symptom id", { symptoms: [{ id: "s1", name: "A" }, { id: "s1", name: "B" }], notes: [] }],
        ["a note without an id", { symptoms: [], notes: [{ date: "2026-01-01", symptoms: [] }] }],
        ["a note with a broken date", { symptoms: [], notes: [{ id: "n1", date: "yesterday", symptoms: [] }] }],
        ["a link to an unknown symptom", {
            symptoms: [], notes: [{ id: "n1", date: "2026-01-01", symptoms: [{ symptomId: "s9", strength: 1 }] }],
        }],
        ["pain out of range", {
            symptoms: [{ id: "s1", name: "A" }],
            notes: [{ id: "n1", date: "2026-01-01", symptoms: [{ symptomId: "s1", strength: 11 }] }],
        }],
    ])("damaged data: %s", (_, data) => expectCode(envelope(data), "corrupted"));
});

describe("tolerates what a newer or older writer may differ in", () => {
    it("drops unknown fields and fills optional ones", () => {
        const backup = parseBackup(envelope({
            symptoms: [{ id: "s1", name: " Headache ", color: "red" }],
            notes: [{ id: "n1", date: "2026-11-28", mood: 3, symptoms: [{ symptomId: "s1", strength: 0, note: "x" }] }],
            weather: [],
        }));

        expect(backup.data).toEqual({
            symptoms: [{ id: "s1", name: "Headache", isHidden: false }],
            notes: [{ id: "n1", date: "2026-11-28", comment: null, symptoms: [{ symptomId: "s1", strength: 0 }] }],
        });
    });
});
