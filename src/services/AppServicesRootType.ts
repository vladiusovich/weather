import OpenMeteoService from "./weather/openMeteoService";
import SymptomsService from "./diary/symptomsService";
import DiaryHistoryService from "./diary/diaryHistoryService";
import DiaryBackupService from "./diary/backup/diaryBackupService";
import GeoMagneticService from "./geoMagnetic/geoMagneticService";

export interface AppServicesRootType {
    diaryHistoryService: DiaryHistoryService;
    symptomsService: SymptomsService;
    diaryBackupService: DiaryBackupService;
    openMeteoService: OpenMeteoService;
    geoMagneticService: GeoMagneticService;
}
