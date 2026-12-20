import { NotebookPen } from "@shared/components/icons";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import UI from "@shared/components/ui";

const NoData: React.FC = () => {
    const { t } = useTranslation();
    const router = useRouter();

    return (
        <UI.YStack flex={1} justify="center" px="4" py="10">
            <UI.FallbackMessage
                icon={<NotebookPen size={56} color="textMuted" />}
                header={t("screens.diary.empty.header")}
                description={
                    <UI.Typo.Text fontSize="2" text="center" color="textMuted">
                        {t("screens.diary.empty.description")}
                    </UI.Typo.Text>
                }
                actions={[{
                    children: t("screens.diary.empty.action"),
                    onPress: () => router.push("/diary/newDiary"),
                    mt: "3",
                }]}
            />
        </UI.YStack>
    );
};

export default NoData;
