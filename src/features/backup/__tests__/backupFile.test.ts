import { File } from "expo-file-system";
import { buildBackupFileName, pickBackupFile } from "../service/backupFile";

jest.mock("expo-print", () => ({}));
jest.mock("expo-sharing", () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));

jest.mock("expo-file-system", () => ({
    File: { pickFileAsync: jest.fn() },
    Directory: { pickDirectoryAsync: jest.fn() },
    Paths: { cache: { uri: "file:///cache" } },
}));

const pickFile = File.pickFileAsync as jest.Mock;

beforeEach(() => jest.clearAllMocks());

describe("buildBackupFileName", () => {
    it("names the file after the local date", () => {
        expect(buildBackupFileName(new Date(2026, 0, 5, 23, 59))).toBe("weathersense-diary-2026-01-05.json");
    });
});

describe("pickBackupFile", () => {
    it("returns the picked file's text", async () => {
        pickFile.mockResolvedValueOnce({ canceled: false, result: { text: async () => "{\"a\":1}" } });

        await expect(pickBackupFile()).resolves.toBe("{\"a\":1}");
    });

    it("returns null when the user closes the picker", async () => {
        pickFile.mockResolvedValueOnce({ canceled: true, result: null });

        await expect(pickBackupFile()).resolves.toBeNull();
    });

    it("returns null when the picker reports cancelling as an error", async () => {
        pickFile.mockRejectedValueOnce(Object.assign(new Error("cancelled"), { code: "ERR_PICKER_CANCELLED" }));

        await expect(pickBackupFile()).resolves.toBeNull();
    });
});
