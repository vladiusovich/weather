import AsyncStorage from "@react-native-async-storage/async-storage";
import { t } from "i18next";
import { currentLanguage, initResources } from "../i18n";

jest.mock("@react-native-async-storage/async-storage", () => ({
    __esModule: true,
    default: { getItem: jest.fn(), setItem: jest.fn() },
}));

jest.mock("expo-localization", () => ({
    getLocales: () => [{ languageCode: "ru" }],
}));

describe("initResources", () => {
    it("falls back to the device language when the saved one can't be read", async () => {
        (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error("storage is broken"));

        await initResources();

        expect(currentLanguage()).toBe("ru");
        expect(t("startupError.retry")).toBe("Попробовать снова");
    });
});
