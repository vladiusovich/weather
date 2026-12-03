import { AppServicesRootType } from "@services/AppServicesRootType";
import DiaryHistoryStore from "./DiaryHistoryStore";
import DiaryFilterStore from "./DiaryFilterStore";
import SymptomsStore from "./SymptomsStore";

class DiaryStore {
    public history: DiaryHistoryStore;
    public diaryFilterStore: DiaryFilterStore;
    public symptoms: SymptomsStore;

    constructor(services: AppServicesRootType) {
        this.history = new DiaryHistoryStore(services.diaryHistoryService);
        this.diaryFilterStore = new DiaryFilterStore();
        this.symptoms = new SymptomsStore(services.symptomsService);
    }
}

export default DiaryStore;
