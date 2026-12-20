import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView } from "react-native";
import { CheckCircle2, Circle, Download, FileSpreadsheet, FileText, Info, Share2 } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import useSymptomTranslation from "@shared/components/format/symptom/useSymptomTranslation";
import { buildDiaryReport, buildExportFileName, EXPORT_PERIODS, ExportFormat, ExportPeriod } from "./utils/report";
import { buildReportHtml } from "./utils/reportHtml";
import { buildDiaryCsv } from "./utils/csv";
import { ReportTranslator } from "./utils/translator";
import {
    createExportFile, ExportContent, exportOnWeb, isWebExport, saveExportFile, shareExportFile,
} from "./service/exportFile";

const FORMATS: { value: ExportFormat; icon: typeof FileText }[] = [
    { value: "pdf", icon: FileText },
    { value: "csv", icon: FileSpreadsheet },
];

/** Locales where Excel expects ";" between columns (the comma is the decimal separator there) */
const SEMICOLON_LANGS = ["ru"];

type Action = "save" | "share";
type Result = { kind: "saved"; fileName: string } | { kind: "error" } | null;

/** Builds a PDF report or a CSV table of the diary, saves it to the device or shares it */
const Export = () => {
    const { t, i18n } = useTranslation();
    const { appStore } = useAppContext();
    const history = appStore.diary.history;
    const { getTranslate } = useSymptomTranslation();

    const [period, setPeriod] = useState<ExportPeriod>("month");
    const [format, setFormat] = useState<ExportFormat>("pdf");
    const [busy, setBusy] = useState<Action | null>(null);
    const [result, setResult] = useState<Result>(null);

    useEffect(() => {
        if (!history.isLoaded) {
            history.fetch();
        }
    }, [history]);

    const report = useMemo(
        () => buildDiaryReport(history.data, period),
        // history.data is replaced on every fetch, so the reference is enough
        [history.data, period],
    );

    const translator: ReportTranslator = {
        t: (key, options) => t(key, options ?? {}),
        symptomName: (s) => getTranslate({ name: s.name }),
    };

    const buildContent = (): ExportContent => {
        const fileName = buildExportFileName(report, format);

        if (format === "pdf") {
            return { format, fileName, content: buildReportHtml(report, translator) };
        }

        const delimiter = SEMICOLON_LANGS.includes(i18n.language) ? ";" : ",";
        return { format, fileName, content: buildDiaryCsv(report.notes, translator, delimiter) };
    };

    const run = async (action: Action) => {
        setBusy(action);
        setResult(null);

        try {
            const content = buildContent();

            if (isWebExport()) {
                await exportOnWeb(content);
                return;
            }

            const file = await createExportFile(content);

            if (action === "share") {
                await shareExportFile(file, format, t("screens.export.shareTitle"));
                return;
            }

            const saved = await saveExportFile(file, format);
            if (saved) {
                setResult({ kind: "saved", fileName: content.fileName });
            }
        } catch (e) {
            console.warn(`Export: failed to ${action}`, e);
            setResult({ kind: "error" });
        } finally {
            setBusy(null);
        }
    };

    const isEmpty = report.notes.length === 0;
    // the diary could not be read at all: "no notes" would be wrong
    const hasLoadError = history.error !== null && !history.isLoaded;

    const getSummary = () => {
        if (hasLoadError) return t("screens.diary.loadError.header");
        if (isEmpty) return t("screens.export.empty");
        return t("screens.export.summary", { count: report.notes.length, days: report.daysWithNotes });
    };

    return (
        <UI.ScreenWrapper Component={ScrollView} contentContainerStyle={{ gap: 20 }}>
            <UI.Paper flexDirection="row" gap="3" items="center">
                <Info size={22} color="textSecondary" />
                <UI.Typo.Text fontSize="2" flex={1} color="textSecondary">{t("screens.export.notice")}</UI.Typo.Text>
            </UI.Paper>

            <UI.YStack gap="2">
                <UI.Typo.H6>{t("screens.export.period")}</UI.Typo.H6>
                <UI.XStack gap="2" flexWrap="wrap">
                    {EXPORT_PERIODS.map((p) => (
                        <UI.Chip
                            key={p}
                            id={p}
                            label={t(`screens.export.periods.${p}`)}
                            selected={p === period}
                            onPress={() => setPeriod(p)}
                        />
                    ))}
                </UI.XStack>
            </UI.YStack>

            <UI.YStack gap="2">
                <UI.Typo.H6>{t("screens.export.format")}</UI.Typo.H6>
                {FORMATS.map(({ value, icon: Icon }) => {
                    const selected = value === format;
                    const Check = selected ? CheckCircle2 : Circle;

                    return (
                        <Pressable
                            key={value}
                            onPress={() => setFormat(value)}
                            accessibilityRole="radio"
                            accessibilityState={{ selected }}
                        >
                            <UI.Paper
                                gap="3"
                                flexDirection="row"
                                items="center"
                                borderWidth={1}
                                borderColor={selected ? "textFaint" : "transparent"}
                            >
                                <Icon size={24} color="textSecondary" />
                                <UI.YStack flex={1} gap="1">
                                    <UI.Typo.Text fontSize="2" fontWeight="600">
                                        {t(`screens.export.formats.${value}.title`)}
                                    </UI.Typo.Text>
                                    <UI.Typo.Text fontSize="1" color="textMuted">
                                        {t(`screens.export.formats.${value}.description`)}
                                    </UI.Typo.Text>
                                </UI.YStack>
                                <Check size={22} color={selected ? "color" : "textFaint"} />
                            </UI.Paper>
                        </Pressable>
                    );
                })}
            </UI.YStack>

            <UI.YStack gap="2">
                <UI.Typo.Text fontSize="2" color="textMuted" text="center">
                    {getSummary()}
                </UI.Typo.Text>
                <UI.XStack gap="2">
                    {!isWebExport() && (
                        <UI.Button
                            flex={1}
                            size="xl"
                            icon={Download}
                            loading={busy === "save"}
                            disabled={busy !== null || isEmpty}
                            opacity={isEmpty ? 0.5 : 1}
                            onPress={() => run("save")}
                        >
                            {t("screens.export.save")}
                        </UI.Button>
                    )}
                    <UI.Button
                        flex={1}
                        size="xl"
                        icon={isWebExport() ? Download : Share2}
                        loading={busy === "share"}
                        disabled={busy !== null || isEmpty}
                        opacity={isEmpty ? 0.5 : 1}
                        onPress={() => run("share")}
                    >
                        {isWebExport() ? t("screens.export.save") : t("screens.export.share")}
                    </UI.Button>
                </UI.XStack>
                {result?.kind === "saved" && (
                    <UI.Typo.Text color="green-10" text="center" fontSize="1">
                        {t("screens.export.saved", { name: result.fileName })}
                    </UI.Typo.Text>
                )}
                {result?.kind === "error" && (
                    <UI.Typo.Text color="red-10" text="center" fontSize="1">
                        {t("screens.export.error")}
                    </UI.Typo.Text>
                )}
            </UI.YStack>
        </UI.ScreenWrapper>
    );
};

export default observer(Export);
