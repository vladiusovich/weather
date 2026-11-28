import UI from "src/shared/components/ui";
import React, { useState } from "react";
import { NativeSyntheticEvent, TextLayoutEventData } from "react-native";
import { useTranslation } from "react-i18next";

const COLLAPSED_LINES = 3;

interface CommentProps {
    data?: string | null;
}

const Comment: React.FC<CommentProps> = ({
    data,
}) => {
    const { t } = useTranslation();
    const [expanded, setExpanded] = useState(false);
    const [canExpand, setCanExpand] = useState(false);

    const text = data?.trim();
    if (!text) {
        return null;
    }

    // measured once on the unclamped first layout: tells whether a "show more" toggle is needed
    const onTextLayout = (e: NativeSyntheticEvent<TextLayoutEventData>) => {
        if (!canExpand && e.nativeEvent.lines.length > COLLAPSED_LINES) {
            setCanExpand(true);
        }
    };

    return (
        <UI.Paper py={8} px={10} rounded={8} bg="$background02" gap="$1">
            <UI.Typo.Text
                fontSize="$2"
                color="$color11"
                numberOfLines={canExpand && !expanded ? COLLAPSED_LINES : undefined}
                onTextLayout={onTextLayout}
            >
                {text}
            </UI.Typo.Text>

            {canExpand && (
                <UI.Typo.Text
                    fontSize="$2"
                    color="$color10"
                    fontWeight="600"
                    self="flex-start"
                    onPress={() => setExpanded((v) => !v)}
                    hitSlop={8}
                    accessibilityRole="button"
                >
                    {expanded ? t("screens.diary.comment.showLess") : t("screens.diary.comment.showMore")}
                </UI.Typo.Text>
            )}
        </UI.Paper>
    );
};

export default Comment;
