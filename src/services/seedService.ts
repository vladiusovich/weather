import { DbContextType } from "@db/index";
import { runSeeds } from "@db/seed/seedRunner";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * v1 was also set after a failed seed, which left the symptom list empty for good.
 * v2 runs the seeds once more for everyone; a list that has symptoms is not changed.
 */
const SEED_FLAG_KEY = "app:seeded:v2";

export class SeedService {
    constructor(private dbContext: DbContextType) {
    }

    /** The flag is set only after success: a failed seed rejects and runs again on the next start */
    async run() {
        const isSeeded = await AsyncStorage.getItem(SEED_FLAG_KEY);

        // the flag, not an empty list, decides: the user may have deleted all the symptoms
        if (isSeeded) return;

        await runSeeds(this.dbContext);
        await AsyncStorage.setItem(SEED_FLAG_KEY, "1");
    }
}
