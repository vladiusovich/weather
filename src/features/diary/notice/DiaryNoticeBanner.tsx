import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { CheckCircle2 } from "@tamagui/lucide-icons-2";
import useAppContext from "@hooks/useAppContext";
import UI from "src/shared/components/ui";

const VISIBLE_MS = 2500;

/** Small pill at the top of the diary confirming the last change, hides by itself */
const DiaryNoticeBanner: React.FC = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const history = appStore.diary.history;
    const notice = history.notice;

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => history.clearNotice(), VISIBLE_MS);
        return () => clearTimeout(timer);
    }, [notice, history]);

    if (!notice) {
        return null;
    }

    return (
        <UI.XStack
            key={notice.id}
            position="absolute"
            t="$2"
            self="center"
            z={10}
            items="center"
            gap="$2"
            px="$3.5"
            py="$2"
            rounded={20}
            bg="$green3"
            borderWidth={1}
            borderColor="$green6"
            transition="quick"
            enterStyle={{ opacity: 0, y: -8 }}
            pointerEvents="none"
            accessibilityLiveRegion="polite"
        >
            <CheckCircle2 size={16} color="$green10" />
            <UI.Typo.Text fontSize="$3" color="$green11">
                {t(`screens.diary.notice.${notice.kind}`)}
            </UI.Typo.Text>
        </UI.XStack>
    );
};

export default observer(DiaryNoticeBanner);
