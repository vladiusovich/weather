import OpenMeteoService from "./weather/openMeteoService";
import SymptomsService from "./diary/symptomsService";
import DiaryHistoryService from "./diary/diaryHistoryService";
import DiaryBackupService from "./diary/backup/diaryBackupService";
import GeoMagneticService from "./geoMagnetic/geoMagneticService";
import SpaceWeatherService from "./spaceWeather/spaceWeatherService";
import AirQualityService from "./airQuality/airQualityService";

export interface AppServicesRootType {
    diaryHistoryService: DiaryHistoryService;
    symptomsService: SymptomsService;
    diaryBackupService: DiaryBackupService;
    openMeteoService: OpenMeteoService;
    airQualityService: AirQualityService;
    geoMagneticService: GeoMagneticService;
    spaceWeatherService: SpaceWeatherService;
}
