import { useModuleContext } from "src/appInit/moduleContext/ModuleStoreContext";
import HealthStatisticStore from "../store/HealthStatisticStore";
import DiaryStatisticService from "../service/DiaryStatisticService";
import useAppContext from "@hooks/useAppContext";

export const useHealthStatisticContext = () => {
    const appContext = useAppContext();
    const ctx = useModuleContext(HealthStatisticStore, { diaryStatisticService: new DiaryStatisticService(appContext.unitOfWork) });
    return ctx;
};

export default useHealthStatisticContext;
