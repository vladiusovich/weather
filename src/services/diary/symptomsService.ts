import { UnitOfWork } from "@db/repositories/unitOfWork";
import { Symptom } from "@domain/diary/types";
import { generateUUID } from "@utils/generateUUID";

class SymptomsService {
    constructor(private unitOfWork: UnitOfWork) {
    }

    public async getList(): Promise<Symptom[]> {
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

    public async rename(id: string, name: string) {
        await this.unitOfWork.symptomRepository.update(id, { name: name.trim() });
    }

    public async setHidden(id: string, isHidden: boolean) {
        await this.unitOfWork.symptomRepository.update(id, { isHidden });
    }

    /** Only a symptom no note mentions can be deleted, otherwise the history would lose it */
    public async delete(id: string) {
        const usage = await this.getUsage();
        if ((usage[id] ?? 0) > 0) {
            throw new Error("Symptom is used in diary notes and can't be deleted");
        }

        await this.unitOfWork.symptomRepository.delete(id);
    }

    public async add(symptom: { name: string }): Promise<Symptom> {
        return this.unitOfWork.symptomRepository.create({
            id: generateUUID(),
            ...symptom,
        });
    }
}

export default SymptomsService;