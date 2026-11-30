import Format from "@shared/components/format";
import UI from "@shared/components/ui";
import { Symptom } from "@appTypes/diary/DiaryHistoryItem";
import React from "react";
import { getPainLevel, painColors } from "@utils/painLevel";

interface SymptomProps {
    data: Symptom;
}

const SymptomChip: React.FC<SymptomProps> = ({
    data,
}) => {
    const colors = painColors[getPainLevel(data.strengthOfPain)];

    return (
        <UI.Chip
            id={data.id}
            label={<Format.Symptom {...data} />}
            size="sm"
            counter={data.strengthOfPain}
            counterBg={colors.accent}
            counterColor={colors.onAccent}
        />
    );
};

export default SymptomChip;
