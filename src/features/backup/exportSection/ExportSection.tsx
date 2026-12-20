import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Download, Share2 } from "@shared/components/icons";
import UI from "@shared/components/ui";
import BackupStore, { ExportAction } from "../store/BackupStore";
import { isWebBackup } from "../service/backupFile";
import StatusMessage from "../statusMessage/StatusMessage";

interface ExportSectionProps {
    backupStore: BackupStore;
}

/** Creates a backup file: saves it to a folder or shares it (on the web, downloads it) */
const ExportSection = ({ backupStore }: ExportSectionProps) => {
    const { t } = useTranslation();
    const { exporting, exportResult, isDiaryEmpty } = backupStore;

    const run = (action: ExportAction) => backupStore.export(action, t("screens.backup.shareTitle"));

    const buttonProps = {
        flex: 1,
        size: "xl",
        disabled: exporting !== null || isDiaryEmpty,
        opacity: isDiaryEmpty ? 0.5 : 1,
    } as const;

    return (
        <UI.YStack gap="2">
            <UI.Typo.H6>{t("screens.backup.export.title")}</UI.Typo.H6>
            <UI.Typo.Text fontSize="2" color="textMuted">
                {isDiaryEmpty
                    ? t("screens.backup.export.empty")
                    : t("screens.backup.export.summary", { count: backupStore.notesCount })}
            </UI.Typo.Text>

            <UI.XStack gap="2">
                {!isWebBackup() && (
                    <UI.Button {...buttonProps} icon={Download} loading={exporting === "save"} onPress={() => run("save")}>
                        {t("screens.backup.export.save")}
                    </UI.Button>
                )}
                <UI.Button
                    {...buttonProps}
                    icon={isWebBackup() ? Download : Share2}
                    loading={exporting === "share"}
                    onPress={() => run("share")}
                >
                    {isWebBackup() ? t("screens.backup.export.save") : t("screens.backup.export.share")}
                </UI.Button>
            </UI.XStack>

            {exportResult?.kind === "saved" && (
                <StatusMessage kind="success">
                    {t("screens.backup.export.saved", { name: exportResult.fileName })}
                </StatusMessage>
            )}
            {exportResult?.kind === "error" && (
                <StatusMessage kind="error">{t("screens.backup.export.error")}</StatusMessage>
            )}
        </UI.YStack>
    );
};

export default observer(ExportSection);
