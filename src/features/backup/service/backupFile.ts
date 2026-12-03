import { Platform } from "react-native";
import * as Sharing from "expo-sharing";
import { Directory, File, Paths, PickSingleFileResult } from "expo-file-system";
import { isPickerCancelled } from "@features/export/service/exportFile";

const MIME_TYPE = "application/json";
const UTI = "public.json";

export const isWebBackup = () => Platform.OS === "web";

/** weathersense-diary-2026-12-03.json */
export const buildBackupFileName = (date: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `weathersense-diary-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
};

/** Writes the backup to the app cache, replacing a stale file with the same name */
export const createBackupFile = async (content: string, fileName: string): Promise<File> => {
    const file = new File(Paths.cache, fileName);
    if (file.exists) {
        file.delete();
    }
    file.create();
    await file.write(content);
    return file;
};

export const shareBackupFile = async (file: File, dialogTitle: string) => {
    if (!(await Sharing.isAvailableAsync())) {
        throw new Error("Sharing is not available on this device");
    }

    await Sharing.shareAsync(file.uri, { mimeType: MIME_TYPE, UTI, dialogTitle });
};

/** Copies the file into a folder the user picks. Returns false when the picker was closed */
export const saveBackupFile = async (file: File): Promise<boolean> => {
    let directory: Directory;
    try {
        directory = await Directory.pickDirectoryAsync();
    } catch (e) {
        if (isPickerCancelled(e)) return false;
        throw e;
    }

    const target = directory.createFile(file.name, MIME_TYPE);
    await target.write(await file.bytes());
    return true;
};

export const downloadBackupOnWeb = (content: string, fileName: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: `${MIME_TYPE};charset=utf-8` }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
};

const pickOnWeb = () => new Promise<string | null>((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = () => {
        const picked = input.files?.[0];
        if (!picked) {
            resolve(null);
            return;
        }
        picked.text().then(resolve, reject);
    };
    input.oncancel = () => resolve(null);
    input.click();
});

/**
 * Lets the user pick a backup file and returns its text, or null when the picker was closed.
 * Any file type is allowed: messengers and drives often hand JSON over as a generic binary.
 */
export const pickBackupFile = async (): Promise<string | null> => {
    if (isWebBackup()) {
        return pickOnWeb();
    }

    let picked: PickSingleFileResult;
    try {
        picked = await File.pickFileAsync({ mimeTypes: "*/*" });
    } catch (e) {
        if (isPickerCancelled(e)) return null;
        throw e;
    }

    if (picked.canceled) {
        return null;
    }

    return picked.result.text();
};
