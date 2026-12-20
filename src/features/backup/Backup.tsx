import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { Info } from "@shared/components/icons";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import BackupStore from "./store/BackupStore";
import ExportSection from "./exportSection/ExportSection";
import ImportSection from "./importSection/ImportSection";

/** Saves the whole diary to a file and restores it from one (e.g. on a new phone) */
const Backup = () => {
    const { t } = useTranslation();
    const { appStore, services } = useAppContext();
    const [backupStore] = useState(() => new BackupStore(appStore, services.diaryBackupService));

    useEffect(() => {
        backupStore.setScreenOpen(true);
        backupStore.loadDiary();
        return () => backupStore.setScreenOpen(false);
    }, [backupStore]);

    return (
        <UI.ScreenWrapper Component={ScrollView} contentContainerStyle={{ gap: 20 }}>
            <UI.Paper flexDirection="row" gap="3" items="center">
                <Info size={22} color="textSecondary" />
                <UI.Typo.Text fontSize="2" flex={1} color="textSecondary">{t("screens.backup.notice")}</UI.Typo.Text>
            </UI.Paper>

            <ExportSection backupStore={backupStore} />
            <ImportSection backupStore={backupStore} />
        </UI.ScreenWrapper>
    );
};

export default observer(Backup);
