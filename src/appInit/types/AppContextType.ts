import { AppApiLayer } from "@api/rest/AppApiLayer";
import { UnitOfWork } from "@db/repositories/unitOfWork";
import { AppServicesRootType } from "@services/AppServicesRootType";
import AppStoreType from "@store/AppStoreType";

export type AppContextType = {
    appStore: AppStoreType;
    services: AppServicesRootType;
    unitOfWork: UnitOfWork;
    api: AppApiLayer;
}
