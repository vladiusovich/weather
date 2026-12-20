import { DbContextType } from "..";
import { BaseSeederType } from "./baseSeedType";
import { SymptomsSeed } from "./seeders/symptoms.seeder";

// a new list on every run: startup can be retried with another DB context
const createSeeders = (dbContext: DbContextType): BaseSeederType[] => [
    new SymptomsSeed(dbContext),
];

/** Rejects on the first failed seeder, so that the caller doesn't take the DB for a seeded one */
export const runSeeds = async (dbContext: DbContextType) => {
    for (const seeder of createSeeders(dbContext)) {
        await seeder.run();
    }
};
