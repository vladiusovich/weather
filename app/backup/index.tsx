import Backup from "@features/backup/Backup";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

const BackupScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{
                title: t("screens.backup.title"),
                headerRight: () => null,
            }} />
            <Backup />
        </>
    );
};

export default BackupScreen;
