import React from "react";
import { FACTOR_LEVELS, FactorLevel } from "@domain/factors/level";
import UI from "@shared/components/ui";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";

type Props = {
    level: FactorLevel | null;
};

/** Three segments: one filled for a low level, all three for a high one. ▬▬ ▬▬ ── */
const LevelMeter: React.FC<Props> = ({ level }) => {
    const filled = level ? FACTOR_LEVELS.indexOf(level) + 1 : 0;

    return (
        <UI.XStack gap="1">
            {FACTOR_LEVELS.map((segment, i) => (
                <UI.View
                    key={segment}
                    flex={1}
                    h="1-5"
                    rounded="10"
                    bg={level && i < filled ? FACTOR_LEVEL_COLORS[level] : "surfaceHighlight"}
                />
            ))}
        </UI.XStack>
    );
};

export default LevelMeter;
