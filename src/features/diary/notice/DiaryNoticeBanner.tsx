import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useIsFocused } from "expo-router";
import { CheckCircle2 } from "@shared/components/icons";
import useAppContext from "@hooks/useAppContext";
import UI from "@shared/components/ui";

const VISIBLE_MS = 2500;

/**
 * Small pill at the top of the diary confirming the last change, hides by itself.
 * Waits until the diary is on screen: a change made elsewhere (e.g. an import) is shown when the user comes back.
 */
const DiaryNoticeBanner: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const history = appStore.diary.history;
    const notice = history.notice;
    const isFocused = useIsFocused();

    useEffect(() => {
        if (!notice || !isFocused) return;
        const timer = setTimeout(() => history.clearNotice(), VISIBLE_MS);
        return () => clearTimeout(timer);
    }, [notice, history, isFocused]);

    if (!notice || !isFocused) {
        return null;
    }

    return (
        <UI.XStack
            key={notice.id}
            position="absolute"
            t="2"
            self="center"
            z={10}
            items="center"
            gap="2"
            px="3-5"
            py="2"
            rounded={20}
            bg="green-3"
            borderWidth={1}
            borderColor="green-6"
            transition="quick"
            opacity="1 enter:0"
            y="0 enter:-8px"
            pointerEvents="none"
            accessibilityLiveRegion="polite"
        >
            <CheckCircle2 size={16} color="green-10" />
            <UI.Typo.Text fontSize="3" color="green-11">
                {t(`screens.diary.notice.${notice.kind}`, { count: notice.count })}
            </UI.Typo.Text>
        </UI.XStack>
    );
};

export default observer(DiaryNoticeBanner);
