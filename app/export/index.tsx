import Export from "src/features/export/Export";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

const ExportScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{
                title: t("screens.export.title"),
                headerRight: () => null,
            }} />
            <Export />
        </>
    );
};

export default ExportScreen;
