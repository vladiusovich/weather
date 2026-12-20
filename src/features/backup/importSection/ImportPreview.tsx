import { useTranslation } from "react-i18next";
import { Upload } from "@shared/components/icons";
import UI from "@shared/components/ui";
import { ImportSummary } from "@services/diary/backup/importPlan";

interface ImportPreviewProps {
    summary: ImportSummary;
    importing: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

/** What importing the picked file will do, with a confirm button */
const ImportPreview = ({ summary, importing, onConfirm, onCancel }: ImportPreviewProps) => {
    const { t } = useTranslation();
    const nothingNew = summary.addedNotes === 0 && summary.addedSymptoms === 0;

    return (
        <UI.Paper gap="2">
            <UI.Typo.Text fontSize="2" fontWeight="600">
                {t("screens.backup.import.preview.total", { count: summary.totalNotes })}
            </UI.Typo.Text>
            <UI.Typo.Text fontSize="2">{t("screens.backup.import.preview.added", { count: summary.addedNotes })}</UI.Typo.Text>
            {summary.skippedNotes > 0 && (
                <UI.Typo.Text fontSize="2" color="textMuted">
                    {t("screens.backup.import.preview.skipped", { count: summary.skippedNotes })}
                </UI.Typo.Text>
            )}
            {summary.addedSymptoms > 0 && (
                <UI.Typo.Text fontSize="2">
                    {t("screens.backup.import.preview.symptoms", { count: summary.addedSymptoms })}
                </UI.Typo.Text>
            )}
            {nothingNew && (
                <UI.Typo.Text fontSize="2" color="textMuted">{t("screens.backup.import.preview.nothingNew")}</UI.Typo.Text>
            )}

            <UI.XStack gap="2" mt="2">
                <UI.Button flex={1} size="lg" disabled={importing} onPress={onCancel}>
                    {t("screens.backup.import.cancel")}
                </UI.Button>
                <UI.Button
                    flex={1}
                    size="lg"
                    icon={Upload}
                    loading={importing}
                    disabled={importing || nothingNew}
                    opacity={nothingNew ? 0.5 : 1}
                    onPress={onConfirm}
                >
                    {t("screens.backup.import.confirm")}
                </UI.Button>
            </UI.XStack>
        </UI.Paper>
    );
};

export default ImportPreview;
