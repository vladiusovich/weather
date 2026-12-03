import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { SearchX } from "@tamagui/lucide-icons-2";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";

/** Empty list because of the filter, not an empty diary */
const NoMatches: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();

    return (
        <UI.YStack flex={1} justify="center" px="$4" py="$10">
            <UI.FallbackMessage
                icon={<SearchX size="$5" color="$color10" />}
                header={t("screens.diary.filter.noMatches.header")}
                description={
                    <UI.Typo.Text text="center" color="$color10">
                        {t("screens.diary.filter.noMatches.description")}
                    </UI.Typo.Text>
                }
                actions={[{
                    children: t("screens.diary.filter.reset"),
                    onPress: () => appStore.diary.diaryFilterStore.reset(),
                    mt: "$3",
                }]}
            />
        </UI.YStack>
    );
};

export default observer(NoMatches);
