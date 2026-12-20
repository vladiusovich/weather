import { AppServicesRootType } from "@services/AppServicesRootType";
import AppStoreType from "@store/AppStoreType";

export type AppContextType = {
    appStore: AppStoreType;
    services: AppServicesRootType;
}
