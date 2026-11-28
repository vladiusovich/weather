import { makeAutoObservable, runInAction } from "mobx";
import DiaryStatisticService from "../service/DiaryStatisticService";
import { DiaryHealthStatisticItem } from "../types/DiaryHealthStatisticItem";

type ConstructorArgsType = {
    diaryStatisticService: DiaryStatisticService;
};

class HealthStatisticStore {
    // Every field needs an initializer: Babel strips bare declarations,
    // so makeAutoObservable would not see them and the UI would not react
    public data: DiaryHealthStatisticItem[] = [];
    public isLoading: boolean = false;
    public error: unknown = null;

    constructor(protected args: ConstructorArgsType) {
        makeAutoObservable(this);
    }

    async fetch() {
        runInAction(() => {
            this.isLoading = true;
            this.error = null;
        });

        try {
            const data = await this.args.diaryStatisticService.getDiaryData();

            runInAction(() => {
                this.data = data;
            });
        } catch (e) {
            console.warn("HealthStatisticStore: failed to load statistic", e);

            runInAction(() => {
                this.error = e;
            });
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }
}

export default HealthStatisticStore;
