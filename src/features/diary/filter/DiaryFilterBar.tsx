import React from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { X } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";

interface DiaryFilterBarProps {
    shown: number;
    total: number;
}

/** Shown above the list while a filter is applied: how many notes match, edit and reset */
const DiaryFilterBar: React.FC<DiaryFilterBarProps> = ({ shown, total }) => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const { diaryFilterStore } = appStore.diary;

    if (!diaryFilterStore.isActive) return null;

    return (
        <UI.XStack items="center" gap="$2" pt="$2">
            <UI.XStack
                flex={1}
                items="center"
                gap="$2"
                onPress={() => diaryFilterStore.openSheet()}
                accessibilityRole="button"
            >
                <UI.Typo.Text fontSize="$3" color="$color11">
                    {t("screens.diary.filter.shown", { shown, total })}
                </UI.Typo.Text>
            </UI.XStack>
            <UI.Button size="$2.5" icon={X} chromeless onPress={() => diaryFilterStore.reset()}>
                {t("screens.diary.filter.reset")}
            </UI.Button>
        </UI.XStack>
    );
};

export default observer(DiaryFilterBar);
