import { UnitOfWork } from "@db/repositories/unitOfWork";
import { generateUUID } from "@utils/generateUUID";

class SymptomsService {
    constructor(private unitOfWork: UnitOfWork) {
    }

    public async getList() {
        const result = await this.unitOfWork.symptomRepository.getAll();
        return result.sort();
    }


    // TODO: creteria: popular | last | etc
    public async getListOf(creteria: "popular") {
        return await this.unitOfWork.symptomRepository.getLatest(5);
    }

    /** symptomId -> number of diary notes that mention it */
    public async getUsage(): Promise<Record<string, number>> {
        const rows = await this.unitOfWork.symptomRepository.getUsageCounts();
        return Object.fromEntries(rows.map((r) => [r.symptomId, r.count]));
    }

    // TODO: delete, update

    public async add(symptom: { name: string }) {
        return this.unitOfWork.symptomRepository.create({
            id: generateUUID(),
            ...symptom,
        });
    }
}

export default SymptomsService;