import { Platform } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Directory, File, Paths } from "expo-file-system";
import { ExportFormat } from "../utils/report";

const FILE_TYPES: Record<ExportFormat, { mimeType: string; UTI: string }> = {
    pdf: { mimeType: "application/pdf", UTI: "com.adobe.pdf" },
    csv: { mimeType: "text/csv", UTI: "public.comma-separated-values-text" },
};

export interface ExportContent {
    format: ExportFormat;
    /** HTML of the report for PDF, the table text for CSV */
    content: string;
    fileName: string;
}

/** Replaces a file in the cache: sharing an old file with the same name would send stale data */
const cacheFile = (name: string) => {
    const file = new File(Paths.cache, name);
    if (file.exists) {
        file.delete();
    }
    return file;
};

/** Writes the export to the app cache under a readable name */
export const createExportFile = async ({ format, content, fileName }: ExportContent): Promise<File> => {
    if (format === "pdf") {
        const { uri } = await Print.printToFileAsync({ html: content });
        // expo-print gives the file a random name: rename it so the doctor gets a readable one
        const target = cacheFile(fileName);
        new File(uri).move(target);
        return target;
    }

    const file = cacheFile(fileName);
    file.create();
    await file.write(content);
    return file;
};

/** Opens the system share sheet: messengers, mail, cloud drives */
export const shareExportFile = async (file: File, format: ExportFormat, dialogTitle: string) => {
    if (!(await Sharing.isAvailableAsync())) {
        throw new Error("Sharing is not available on this device");
    }

    await Sharing.shareAsync(file.uri, { ...FILE_TYPES[format], dialogTitle });
};

/** The pickers reject with a "cancelled" error when the user closes them */
export const isPickerCancelled = (e: unknown) => {
    const { code, message } = (e ?? {}) as { code?: string; message?: string };
    return /cancel/i.test(`${code ?? ""} ${message ?? ""}`);
};

/**
 * Lets the user pick a folder (Downloads, Documents, a cloud drive) and copies the file there.
 * Returns false when the user closed the picker.
 */
export const saveExportFile = async (file: File, format: ExportFormat): Promise<boolean> => {
    let directory: Awaited<ReturnType<typeof Directory.pickDirectoryAsync>>;
    try {
        directory = await Directory.pickDirectoryAsync();
    } catch (e) {
        if (isPickerCancelled(e)) return false;
        throw e;
    }

    // on Android the folder is a content URI: the file has to be created through it
    const target = directory.createFile(file.name, FILE_TYPES[format].mimeType);
    await target.write(await file.bytes());
    return true;
};

const downloadOnWeb = (content: string, fileName: string, mimeType: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
};

/** The browser has no share sheet for files: PDF opens the print dialog ("Save as PDF"), CSV downloads */
export const exportOnWeb = async ({ format, content, fileName }: ExportContent) => {
    if (format === "pdf") {
        await Print.printAsync({ html: content });
        return;
    }

    downloadOnWeb(content, fileName, `${FILE_TYPES.csv.mimeType};charset=utf-8`);
};

export const isWebExport = () => Platform.OS === "web";
