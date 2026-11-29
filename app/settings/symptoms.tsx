import Symptoms from "src/features/settings/symptoms/Symptoms";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

const SymptomsScreen = () => {
    const { t } = useTranslation();

    return (
        <>
            <Stack.Screen options={{
                title: t("screens.symptoms.title"),
                headerRight: () => null,
            }} />
            <Symptoms />
        </>
    );
};

export default SymptomsScreen;
