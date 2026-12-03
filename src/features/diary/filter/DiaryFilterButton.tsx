import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Funnel } from "@tamagui/lucide-icons-2";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";
import { PressableHeaderIcon } from "@shared/route/useHeaderOptions";

/** Header button of the diary tab: opens the filter sheet, shows a dot while a filter is applied */
const DiaryFilterButton: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const { diaryFilterStore } = appStore.diary;

    return (
        <PressableHeaderIcon
            onPress={() => diaryFilterStore.openSheet()}
            accessibilityRole="button"
            accessibilityLabel={t("screens.diary.filter.title")}
            accessibilityState={{ selected: diaryFilterStore.isActive }}
        >
            <UI.View>
                <Funnel size="$1.5" />
                {diaryFilterStore.isActive && (
                    <UI.View
                        position="absolute"
                        t={0}
                        r={0}
                        width="$0.75"
                        height="$0.75"
                        rounded="$10"
                        bg="$accent1"
                    />
                )}
            </UI.View>
        </PressableHeaderIcon>
    );
};

export default observer(DiaryFilterButton);
