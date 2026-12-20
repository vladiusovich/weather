import { useTranslation } from "react-i18next";
import { AlertCircle } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";

/** The notes could not be read: must not look like an empty diary */
const LoadError: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();

    return (
        <UI.YStack flex={1} justify="center" px="4" py="10">
            <UI.FallbackMessage
                icon={<AlertCircle size={56} color="textMuted" />}
                header={t("screens.diary.loadError.header")}
                description={
                    <UI.Typo.Text fontSize="2" text="center" color="textMuted">
                        {t("screens.diary.loadError.description")}
                    </UI.Typo.Text>
                }
                actions={[{
                    children: t("screens.diary.loadError.action"),
                    onPress: () => appStore.diary.history.fetch(),
                    mt: "3",
                }]}
            />
        </UI.YStack>
    );
};

export default LoadError;
