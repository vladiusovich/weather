import React from "react";
import UI from "src/shared/components/ui";

const HEIGHTS = [96, 72, 120, 84];

/** Placeholder shown until the first fetch finishes, so "loading" never looks like "empty" */
const DiaryHistorySkeleton: React.FC = () => {
    return (
        <UI.YStack gap="$2" pt="$3">
            {HEIGHTS.map((h, i) => <UI.Skeleton key={i} height={h} />)}
        </UI.YStack>
    );
};

export default DiaryHistorySkeleton;
