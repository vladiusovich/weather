import Format from "@shared/components/format";
import UI from "@shared/components/ui";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";
import React from "react";
import SymptomItems from "../../common/symptomItems/SymptomItems";
import Comment from "./comment/Comment";
import { getMaxPain, getPainLevel, painColors } from "@utils/painLevel";

const STRIPE_WIDTH = 4;

interface HistoryItemProps {
    data: DiaryHistoryItem;
    onPress?: (item: DiaryHistoryItem) => void;
    onLongPress?: (item: DiaryHistoryItem) => void;
}

const HistoryItem: React.FC<HistoryItemProps> = ({
    data,
    onPress,
    onLongPress,
}) => {
    const level = getPainLevel(getMaxPain(data.symptoms));
    const stripeColor = painColors[level].accent;

    return (
        <UI.Paper
            overflow="hidden"
            pl="4"
            opacity="1 press:0.85"
            scale="1 press:0.99"
            transition="quick"
            onPress={() => onPress?.(data)}
            onLongPress={() => onLongPress?.(data)}
            accessibilityRole="button"
        >
            {/* strongest pain of the note, readable at a glance while scrolling */}
            <UI.View
                position="absolute"
                l={0}
                t={0}
                b={0}
                width={STRIPE_WIDTH}
                bg={stripeColor as any}
            />

            <UI.YStack gap="2-5">
                <Format.Date
                    fontSize="2"
                    fontWeight="600"
                    color="color10"
                    value={data.date}
                    variant="time"
                />
                <SymptomItems data={data.symptoms} />
                <Comment data={data.comment} />
            </UI.YStack>
        </UI.Paper>
    );
};

// plain data + stable callbacks: re-renders only when its own note changes
export default React.memo(HistoryItem);
