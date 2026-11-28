import UI from "src/shared/components/ui";
import { Symptom } from "@appTypes/diary/DiaryHistoryItem";
import React, { useMemo } from "react";
import SymptomChip from "./SymptomChip";
import FeelingGood from "./FeelingGood";
import { sortByPainDesc } from "../../utils/painLevel";

interface SymptomItemsProps {
    data: Symptom[];
}

const SymptomItems: React.FC<SymptomItemsProps> = ({
    data,
}) => {
    const sorted = useMemo(() => sortByPainDesc(data), [data]);

    if (sorted.length === 0) {
        return <FeelingGood />;
    }

    return (
        <UI.XStack
            items="stretch"
            gap="$1.5"
            flexWrap="wrap"
        >
            {sorted.map((i) => <SymptomChip key={i.id} data={i} />)}
        </UI.XStack>
    );
};

export default SymptomItems;
