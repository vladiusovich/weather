import { makeAutoObservable, runInAction } from "mobx";
import DiaryStatisticService from "../service/DiaryStatisticService";
import { DiaryHealthStatisticItem } from "../types/DiaryHealthStatisticItem";

type ConstructorArgsType = {
    diaryStatisticService: DiaryStatisticService;
};

class HealthStatisticStore {
    public data?: DiaryHealthStatisticItem[];

    constructor(protected args: ConstructorArgsType) {
        makeAutoObservable(this);
    }

    async fetch() {
        const data = await this.args.diaryStatisticService.getDiaryData();

        console.log("HealthStatisticStore", data)

        runInAction(() => {
            this.data = data;
        });
    }
}

export default HealthStatisticStore;
