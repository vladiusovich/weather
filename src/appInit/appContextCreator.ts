import { SeedService } from "../services/seedService";
import { DbContextType, initDb, runMigrations } from "@db/index";
import { initResources } from "@services/translations/i18n";
import initAppServices from "./appServices.init";
import AppStoreType from "@store/AppStoreType";
import { AppServicesRootType } from "../services/AppServicesRootType";
import initAppStore from "./appStore.init";
import { AppApiLayer } from "@api/rest/AppApiLayer";
import initApiLayer from "./apiLayer.init";
import { AppContextType } from "./types/AppContextType";
import { installDevTools } from "./devTools";

export class AppContextCreator {
    private appStore!: AppStoreType;
    private services!: AppServicesRootType;
    private api!: AppApiLayer;
    private dbContext!: DbContextType;

    async create(): Promise<AppContextType> {
        await this.init();
        return this.getContext();
    }

    private async init() {
        try {
            // first, so that the error screen is translated whatever fails next
            await this.runStep(this.initI18n);
            await this.runStep(this.initDb);
            await this.runStep(this.runMigrations);
            await this.runStep(this.seedData);
            await this.runStep(this.initApi);
            await this.runStep(this.initServices);
            await this.runStep(this.initStores);
            await this.runStep(this.initDevTools);

            // console.info('[AppContext] ✅ init complete');
        } catch (err) {
            console.error("[AppContext] ❌ init failed:", err);
            throw err;
        }
    }

    private getContext(): AppContextType {
        return {
            appStore: this?.appStore,
            services: this?.services,
            unitOfWork: this?.dbContext?.unitOfWork,
            api: this?.api,
        };
    }

    // eslint-disable-next-line class-methods-use-this
    private async initI18n() {
        await initResources();
    }

    private async initDb() {
        this.dbContext = await initDb();
    }

    private async runMigrations() {
        await runMigrations(this.dbContext.db);
    }

    private async seedData() {
        await new SeedService(this.dbContext).run();
    }

    private async initApi() {
        this.api = await initApiLayer();
    }

    private async initServices() {
        this.services = await initAppServices(this.dbContext, this.api);
    }

    private async initStores() {
        if (!this.services) throw new Error("Services not ready");
        this.appStore = await initAppStore(this.services);
    }

    private async initDevTools() {
        installDevTools(this.dbContext, this.appStore);
    }

    private async runStep(fn: () => Promise<void>) {
        // console.info(`[AppContext] ▶️ ${name}`);
        await fn.call(this);
        // console.info(`[AppContext] ✔️ ${name}`);
    }
}
