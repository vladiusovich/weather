import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Directory } from "expo-file-system";
import { createExportFile, saveExportFile, shareExportFile } from "../service/exportFile";

jest.mock("expo-print", () => ({
    printToFileAsync: jest.fn(async () => ({ uri: "file:///cache/Print/abc123.pdf" })),
    printAsync: jest.fn(),
}));

jest.mock("expo-sharing", () => ({
    isAvailableAsync: jest.fn(async () => true),
    shareAsync: jest.fn(),
}));

jest.mock("expo-file-system", () => {
    /** In-memory files: uri -> content */
    const disk = new Map<string, string | Uint8Array>();

    class MockFile {
        uri: string;

        constructor(...parts: (string | { uri: string })[]) {
            this.uri = parts.map((p) => (typeof p === "string" ? p : p.uri)).join("/");
        }

        get name() { return this.uri.split("/").pop()!; }
        get exists() { return disk.has(this.uri); }
        create() { disk.set(this.uri, ""); }
        delete() { disk.delete(this.uri); }
        write(content: string | Uint8Array) { disk.set(this.uri, content); }
        async bytes() {
            const content = disk.get(this.uri) ?? "";
            return typeof content === "string" ? new TextEncoder().encode(content) : content;
        }
        move(target: MockFile) {
            disk.set(target.uri, disk.get(this.uri) ?? "");
            disk.delete(this.uri);
            this.uri = target.uri;
        }
    }

    class MockDirectory {
        uri: string;
        constructor(uri: string) { this.uri = uri; }
        createFile = jest.fn((name: string) => new MockFile(this.uri, name));
        static pickDirectoryAsync = jest.fn();
    }

    return { File: MockFile, Directory: MockDirectory, Paths: { cache: { uri: "file:///cache" } }, __disk: disk };
});

const { __disk: disk } = jest.requireMock<{ __disk: Map<string, string | Uint8Array> }>("expo-file-system");
const pickDirectory = Directory.pickDirectoryAsync as jest.Mock;

beforeEach(() => {
    disk.clear();
    jest.clearAllMocks();
});

describe("createExportFile", () => {
    it("writes CSV to the cache, replacing a stale file with the same name", async () => {
        disk.set("file:///cache/diary.csv", "old");

        const file = await createExportFile({ format: "csv", content: "a;b", fileName: "diary.csv" });

        expect(file.uri).toBe("file:///cache/diary.csv");
        expect(disk.get("file:///cache/diary.csv")).toBe("a;b");
    });

    it("renames the printed PDF to a readable name", async () => {
        disk.set("file:///cache/Print/abc123.pdf", "%PDF");
        disk.set("file:///cache/diary.pdf", "old");

        const file = await createExportFile({ format: "pdf", content: "<html />", fileName: "diary.pdf" });

        expect(Print.printToFileAsync).toHaveBeenCalledWith({ html: "<html />" });
        expect(file.name).toBe("diary.pdf");
        expect(disk.get("file:///cache/diary.pdf")).toBe("%PDF");
        expect(disk.has("file:///cache/Print/abc123.pdf")).toBe(false);
    });
});

describe("shareExportFile", () => {
    it("shares with the file type of the format", async () => {
        const file = await createExportFile({ format: "csv", content: "x", fileName: "d.csv" });

        await shareExportFile(file, "csv", "Title");

        expect(Sharing.shareAsync).toHaveBeenCalledWith("file:///cache/d.csv", expect.objectContaining({
            mimeType: "text/csv",
            dialogTitle: "Title",
        }));
    });

    it("fails when the device can't share", async () => {
        (Sharing.isAvailableAsync as jest.Mock).mockResolvedValueOnce(false);
        const file = await createExportFile({ format: "csv", content: "x", fileName: "d.csv" });

        await expect(shareExportFile(file, "csv", "Title")).rejects.toThrow();
        expect(Sharing.shareAsync).not.toHaveBeenCalled();
    });
});

describe("saveExportFile", () => {
    it("copies the file into the picked folder", async () => {
        const folder = new Directory("content://downloads");
        pickDirectory.mockResolvedValueOnce(folder);
        const file = await createExportFile({ format: "pdf", content: "<html />", fileName: "diary.pdf" });
        disk.set(file.uri, "%PDF");

        await expect(saveExportFile(file, "pdf")).resolves.toBe(true);

        expect(folder.createFile).toHaveBeenCalledWith("diary.pdf", "application/pdf");
        expect(new TextDecoder().decode(disk.get("content://downloads/diary.pdf") as Uint8Array)).toBe("%PDF");
    });

    it("returns false when the user closes the folder picker", async () => {
        pickDirectory.mockRejectedValueOnce(Object.assign(new Error("The file picker was cancelled by the user"), {
            code: "ERR_PICKER_CANCELLED",
        }));
        const file = await createExportFile({ format: "csv", content: "x", fileName: "d.csv" });

        await expect(saveExportFile(file, "csv")).resolves.toBe(false);
    });

    it("rethrows other errors", async () => {
        pickDirectory.mockRejectedValueOnce(new Error("No permission"));
        const file = await createExportFile({ format: "csv", content: "x", fileName: "d.csv" });

        await expect(saveExportFile(file, "csv")).rejects.toThrow("No permission");
    });
});
