import Format from "@shared/components/format";
import UI from "@shared/components/ui";
import { NoteSymptom } from "@domain/diary/types";
import React from "react";
import { getPainLevel } from "@domain/diary/painLevel";
import { painColors } from "@shared/components/painLevel/painColors";

interface SymptomProps {
    data: NoteSymptom;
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
