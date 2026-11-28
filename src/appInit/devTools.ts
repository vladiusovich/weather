/* eslint-disable no-console */
import { DbContextType } from "@db/index";
import { DiaryNotesSeed, DiaryNotesSeedOptions } from "@db/seed/seeders/diaryNotes.seeder";
import AppStoreType from "@store/AppStoreType";

const HELP = `
devSeed — test data helpers (dev builds only)

  devSeed.diary(options?)   add test diary notes
  devSeed.clearDiary()      delete ALL diary notes
  devSeed.help()            show this help

diary options (all optional):
  days          90     days back from today
  minPerDay     0      min notes per day
  maxPerDay     2      max notes per day
  goodChance    0.25   share of "feeling good" notes (no symptoms)
  maxSymptoms   3      max symptoms in one note
  minPain       1      pain range, 1–10
  maxPain       10
  commentChance 0.4    share of notes with a comment
  clear         false  wipe existing notes first
  seed          —      number; same seed gives the same data

examples:
  devSeed.diary()
  devSeed.diary({ days: 365, maxPerDay: 3, clear: true })
  devSeed.diary({ days: 30, minPain: 7, goodChance: 0, seed: 42 })
`;

export interface DevSeedApi {
    diary: (options?: DiaryNotesSeedOptions) => Promise<void>;
    clearDiary: () => Promise<void>;
    help: () => void;
}

declare global {
    // eslint-disable-next-line no-var
    var devSeed: DevSeedApi | undefined;
}

/**
 * Exposes `devSeed` on the global object, so test data can be generated
 * from the JS debugger console (React Native DevTools: press `j` in the Expo CLI).
 */
export const installDevTools = (dbContext: DbContextType, appStore: AppStoreType) => {
    if (!__DEV__) return;

    const refresh = () => appStore.diary.history.fetch();

    globalThis.devSeed = {
        diary: async (options) => {
            try {
                const result = await new DiaryNotesSeed(dbContext).run(options);
                await refresh();
                console.log(`🌱 Diary seeded: ${result.notes} notes, ${result.links} symptom links (${result.from} → ${result.to})`);
            } catch (err) {
                console.error("❌ Diary seed failed:", err);
            }
        },
        clearDiary: async () => {
            try {
                await dbContext.unitOfWork.diaryHistoryRepository.deleteAll();
                await refresh();
                console.log("🧹 Diary cleared");
            } catch (err) {
                console.error("❌ Diary clear failed:", err);
            }
        },
        help: () => console.log(HELP),
    };

    console.log("🛠  devSeed is available in the console — run devSeed.help()");
};
