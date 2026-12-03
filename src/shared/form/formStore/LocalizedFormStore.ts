import AppStoreType from "@store/AppStoreType";
import { TFunction } from "i18next";
import { FormStore, FormStoreOptions } from "./FormStore";

abstract class LocalizedFormStore<T extends Record<string, any>> extends FormStore<T> {
    constructor(protected appStore: AppStoreType, protected t: TFunction, options?: FormStoreOptions<T>) {
        super(options);
    }
}

export default LocalizedFormStore;