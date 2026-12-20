import { DbContextType } from "..";
import { BaseSeederType, SeederOptionsType } from "./baseSeedType";
import { SymptomsSeed } from "./seeders/symptoms.seeder";

// a new list on every run: startup can be retried with another DB context
const createSeeders = (dbContext: DbContextType): BaseSeederType[] => [
    new SymptomsSeed(dbContext),
];

export const runSeeds = async (dbContext: DbContextType, options: SeederOptionsType) => {
    const seeders = createSeeders(dbContext);

    // console.log(`🌱 Running seeders (count: ${seeders.length})...\n`);

    for (const seeder of seeders) {
        try {
            // console.log(`🔸 Seeding: ${seeder.name}`);
            await seeder.run(options);
            // console.log(`✅ Done: ${seeder.name}\n`);
        } catch (err) {
            console.error(`❌ Failed: ${seeder.name}`, err);
        }
    }

    // console.log("🌿 Seeding complete.");
};
