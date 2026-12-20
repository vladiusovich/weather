export type ApiUrlType = "meteo" | "airQuality" | "geoMagnetic" | "noaaSpaceWeather";

// TODO: config file?
const apiUrls: Record<ApiUrlType, string> = {
    meteo: "https://api.open-meteo.com/v1",
    airQuality: "https://air-quality-api.open-meteo.com/v1",
    geoMagnetic: "https://kp.gfz-potsdam.de/app",
    noaaSpaceWeather: "https://services.swpc.noaa.gov",
};

export default apiUrls;
