import React from "react";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { FactorLevel } from "@utils/factorLevel.helper";
import { FACTOR_LEVEL_COLORS } from "./levelColors";

type Props = {
    /** "Today" / "Tomorrow" */
    label: string;
    level: FactorLevel | null;
    /** The level's wording; "no data" is shown without it */
    levelLabel: string | null;
    /** The figure behind the level, e.g. "−4.1 in 24 h" */
    detail?: string;
};

/**
 * One day on a factor card:
 * Today   ● Moderate change   −4.1 in 24 h
 */
const FactorDayRow: React.FC<Props> = ({ label, level, levelLabel, detail }) => {
    const { t } = useTranslation();

    return (
        <UI.XStack gap="$2" items="center">
            <UI.Typo.Text width="$8" fontSize="$3" opacity={0.7} numberOfLines={1}>{label}</UI.Typo.Text>

            {level && levelLabel ? (
                <>
                    <UI.View width="$0.75" height="$0.75" rounded="$10" bg={FACTOR_LEVEL_COLORS[level]} />
                    <UI.Typo.Text flex={1} fontSize="$3" fontWeight="600" numberOfLines={1}>{levelLabel}</UI.Typo.Text>
                </>
            ) : (
                <UI.Typo.Text flex={1} fontSize="$3" opacity={0.5}>{t("meteo.pressure.noData")}</UI.Typo.Text>
            )}

            {detail && <UI.Typo.Text fontSize="$2" opacity={0.7}>{detail}</UI.Typo.Text>}
        </UI.XStack>
    );
};

export default FactorDayRow;
