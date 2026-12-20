import { UnitOfWork } from "@db/repositories/unitOfWork";
import { DiaryHistoryItem } from "@domain/diary/types";
import { sortByDate } from "@utils/array.helper";

class DiaryHistoryService {
    constructor(private unitOfWork: UnitOfWork) { }

    public async getHistory(): Promise<DiaryHistoryItem[]> {
        const result = await this.unitOfWork.diaryHistoryRepository.getAll();
        const historyItems: DiaryHistoryItem[] = result.map((record) => ({
            id: record.id,
            date: record.date,
            comment: record.comment,
            symptoms: record.diaryHistoryRecordsToSymptoms.map((link) => ({
                id: link.symptom.id,
                name: link.symptom.name,
                strengthOfPain: link.strengthOfPain,
            })),
        }));

        return sortByDate(historyItems, "date", "desc");
    }

    public async addNote(item: DiaryHistoryItem) {
        await this.unitOfWork.diaryHistoryRepository.create(item);
    }

    public async updateNote(item: DiaryHistoryItem) {
        await this.unitOfWork.diaryHistoryRepository.update(item);
    }

    public async deleteNote(id: string) {
        await this.unitOfWork.diaryHistoryRepository.delete(id);
    }
}

export default DiaryHistoryService;
