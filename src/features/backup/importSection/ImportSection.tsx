import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { FolderOpen } from "@shared/components/icons";
import UI from "@shared/components/ui";
import BackupStore from "../store/BackupStore";
import StatusMessage from "../statusMessage/StatusMessage";
import ImportPreview from "./ImportPreview";

interface ImportSectionProps {
    backupStore: BackupStore;
}

/** Restores the diary from a backup file: pick → preview → import */
const ImportSection = ({ backupStore }: ImportSectionProps) => {
    const { t } = useTranslation();
    const state = backupStore.importState;

    return (
        <UI.YStack gap="2">
            <UI.Typo.H6>{t("screens.backup.import.title")}</UI.Typo.H6>
            <UI.Typo.Text fontSize="2" color="textMuted">{t("screens.backup.import.description")}</UI.Typo.Text>

            {state.kind === "preview" || state.kind === "importing" ? (
                <ImportPreview
                    summary={state.summary}
                    importing={state.kind === "importing"}
                    onConfirm={() => backupStore.confirmImport()}
                    onCancel={() => backupStore.cancelImport()}
                />
            ) : (
                <UI.Button
                    size="xl"
                    icon={FolderOpen}
                    loading={state.kind === "reading"}
                    disabled={state.kind === "reading"}
                    onPress={() => backupStore.chooseFile()}
                >
                    {t("screens.backup.import.choose")}
                </UI.Button>
            )}

            {state.kind === "done" && (
                <StatusMessage kind="success">
                    {state.summary.addedNotes > 0
                        ? t("screens.backup.import.done", { count: state.summary.addedNotes })
                        : t("screens.backup.import.nothingImported")}
                </StatusMessage>
            )}
            {state.kind === "error" && (
                <StatusMessage kind="error">{t(`screens.backup.import.errors.${state.code}`)}</StatusMessage>
            )}
        </UI.YStack>
    );
};

export default observer(ImportSection);
