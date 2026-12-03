import React from "react";
import UI from "@shared/components/ui";
import { NoteSymptomOption } from "../utils/filterNotes";

interface SymptomOptionChipProps {
    option: NoteSymptomOption;
    label: string;
    selected: boolean;
    /** Show how many notes mention it */
    withCount?: boolean;
    onPress: (id: string) => void;
}

const SymptomOptionChip: React.FC<SymptomOptionChipProps> = ({ option, label, selected, withCount, onPress }) => (
    <UI.Chip
        id={option.id}
        size="sm"
        label={label}
        counter={withCount ? option.count : undefined}
        selected={selected}
        onPress={onPress}
    />
);

export default React.memo(SymptomOptionChip);
