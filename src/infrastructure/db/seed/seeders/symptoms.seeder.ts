import { DbContextType } from "@db/index";
import { generateUUID } from "@utils/generateUUID";
import { BaseSeederType } from "../baseSeedType";

export class SymptomsSeed implements BaseSeederType {
    public readonly name = "Symptoms";

    /** Source data — keep it private so callers can’t mutate it. */
    private static readonly symptoms = [
        "Headache",
        "Migraine",
        "Joint pain",
        "Muscle ache",
        "Back pain",
        "Neck pain",
        "Scarring pain",
        "Toothache",
        "Pressure in sinuses",
        "Fatigue",
    ] as const;

    constructor(private ctx: DbContextType) { }

    async run(): Promise<void> {
        const repo = this.ctx.unitOfWork.symptomRepository;
        const existing = await repo.getAll();

        if (existing.length > 0) return;

        await repo.createRange(
            SymptomsSeed.symptoms.map((name) => ({
                id: generateUUID(),
                name,
            })),
        );
    }
}
