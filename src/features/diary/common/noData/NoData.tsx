import { NotebookPen } from "@tamagui/lucide-icons-2";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import UI from "src/shared/components/ui";

const NoData: React.FC = () => {
    const { t } = useTranslation();
    const router = useRouter();

    return (
        <UI.YStack flex={1} justify="center" px="$4" py="$10">
            <UI.FallbackMessage
                icon={<NotebookPen size={56} color="$color10" />}
                header={t("screens.diary.empty.header")}
                description={
                    <UI.Typo.Text text="center" color="$color10">
                        {t("screens.diary.empty.description")}
                    </UI.Typo.Text>
                }
                actions={[{
                    children: t("screens.diary.empty.action"),
                    onPress: () => router.push("/diary/newDiary"),
                    mt: "$3",
                }]}
            />
        </UI.YStack>
    );
};

export default NoData;
