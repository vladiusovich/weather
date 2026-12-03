import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { Info } from "@tamagui/lucide-icons-2";
import UI from "@shared/components/ui";
import useAppContext from "@hooks/useAppContext";
import BackupStore from "./store/BackupStore";
import ExportSection from "./exportSection/ExportSection";
import ImportSection from "./importSection/ImportSection";

/** Saves the whole diary to a file and restores it from one (e.g. on a new phone) */
const Backup = () => {
    const { t } = useTranslation();
    const { appStore, services } = useAppContext();
    const [store] = useState(() => new BackupStore(appStore, services.diaryBackupService));

    useEffect(() => {
        store.setScreenOpen(true);
        store.loadDiary();
        return () => store.setScreenOpen(false);
    }, [store]);

    return (
        <UI.ScreenWrapper Component={ScrollView} contentContainerStyle={{ gap: 20 }}>
            <UI.Paper flexDirection="row" gap="$3" items="center">
                <Info size={22} color="$color11" />
                <UI.Typo.Text flex={1} color="$color11">{t("screens.backup.notice")}</UI.Typo.Text>
            </UI.Paper>

            <ExportSection store={store} />
            <ImportSection store={store} />
        </UI.ScreenWrapper>
    );
};

export default observer(Backup);
