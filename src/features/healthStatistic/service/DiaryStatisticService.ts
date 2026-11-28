import { UnitOfWork } from "@db/repositories/unitOfWork";
import { sortByDate } from "@utils/array.helper";
import { DiaryHealthItem } from "../types/DiaryHealthItem";
import { DiaryHealthStatisticItem } from "../types/DiaryHealthStatisticItem";

class DiaryStatisticService {
    constructor(private unitOfWork: UnitOfWork) { }

    public async getDiaryData(): Promise<DiaryHealthStatisticItem[]> {
        const result = await this.unitOfWork.diaryStatisticRepository.getAll();
        const historyItems = result.map((record) => ({
            id: record.id,
            date: record.date,
            symptoms: record.diaryHistoryRecordsToSymptoms.map((rel) => ({
                id: rel.symptom.id,
                strengthOfPain: rel.strengthOfPain,
            })),
        })) as DiaryHealthItem[];

        const sorted = sortByDate(historyItems, "date", "asc");

        const m = sorted
            .filter(r => r.symptoms.length > 0)
            .map(r => {
                const sum = r.symptoms.reduce((acc, i) => {
                    return acc + i.strengthOfPain;
                }, 0);

                return {
                    id: r.id,
                    date: r.date,
                    averageSymptomsPain: sum / r.symptoms.length,
                };
            }) as DiaryHealthStatisticItem[];

        return m;
    }
}

export default DiaryStatisticService;
