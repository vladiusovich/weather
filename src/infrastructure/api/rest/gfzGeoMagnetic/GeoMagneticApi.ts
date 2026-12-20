import GfzGeoMagneticRequest from "@appTypes/geoMagnetic/gfzGeoMagneticRequest";
import GfzGeoMagneticResponse from "@appTypes/geoMagnetic/gfzGeoMagneticResponse";
import { IHttpClient } from "../core/httpClient/IHttpClient";

class GeoMagneticApi {
    constructor(private readonly httpClient: IHttpClient) {}

    public async fetchData(request: GfzGeoMagneticRequest) {
        const d = await this.httpClient.request<GfzGeoMagneticResponse>({
            method: "GET",
            url: "/json/", // the last "/" is required
            cacheTimeInSeconds: 600,
            params: request,
        });

        return d.data;
    }
};

export default GeoMagneticApi;

