import React from "react";
import { useTranslation } from "react-i18next";
import UI from "src/shared/components/ui";
import { StatisticPeriod } from "../types/DiaryHealthStatisticItem";

const PERIODS: StatisticPeriod[] = ["week", "month", "all"];

type Props = {
    value: StatisticPeriod;
    onChange: (value: StatisticPeriod) => void;
};

const PeriodSelector: React.FC<Props> = ({ value, onChange }) => {
    const { t } = useTranslation();

    return (
        <UI.XStack gap="$2">
            {PERIODS.map(p => (
                <UI.Chip
                    key={p}
                    id={p}
                    label={t(`screens.healthStatistic.periods.${p}`)}
                    selected={p === value}
                    onPress={() => onChange(p)}
                />
            ))}
        </UI.XStack>
    );
};

export default PeriodSelector;
