import OpenMeteoService from "../services/weather/openMeteoService";
import SymptomsService from "../services/diary/symptomsService";
import DiaryHistoryService from "../services/diary/diaryHistoryService";
import DiaryBackupService from "../services/diary/backup/diaryBackupService";
import Constants from "expo-constants";
import { DbContextType } from "@db/index";
import GeoMagneticService from "../services/geoMagnetic/geoMagneticService";
import SpaceWeatherService from "../services/spaceWeather/spaceWeatherService";
import AirQualityService from "../services/airQuality/airQualityService";
import { AppServicesRootType } from "../services/AppServicesRootType";
import { AppApiLayer } from "@api/rest/AppApiLayer";

const initAppServices = async (dbContext: DbContextType, api: AppApiLayer): Promise<AppServicesRootType> => {
    const services = {
        diaryHistoryService: new DiaryHistoryService(dbContext.unitOfWork),
        symptomsService: new SymptomsService(dbContext.unitOfWork),
        diaryBackupService: new DiaryBackupService(dbContext.unitOfWork, Constants.expoConfig?.version),
        openMeteoService: new OpenMeteoService(api.meteo),
        airQualityService: new AirQualityService(api.airQuality),
        geoMagneticService: new GeoMagneticService(api.geoMagneticApi),
        spaceWeatherService: new SpaceWeatherService(api.noaaSpaceWeather),
    };

    return services;
};

export default initAppServices;
