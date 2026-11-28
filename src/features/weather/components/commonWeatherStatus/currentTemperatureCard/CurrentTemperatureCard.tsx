import React from "react";
import { useTranslation } from "react-i18next";
import UI from "src/shared/components/ui";
import Format from "src/shared/components/format";

type Props = {
    temperature?: number;
    apparentTemperature?: number;
    max?: number;
    min?: number;
    weatherCode?: number;
};

const LabelTemp: React.FC<{ label: string; value?: number | null }> = ({ label, value }) => {
    if (value == null) return null;
    return (
        <UI.XStack gap="$1" items="center">
            <UI.Typo.Text fontSize="$3" opacity={0.7}>{label}</UI.Typo.Text>
            <Format.Temp fontSize="$3" fontWeight="600" value={value} />
        </UI.XStack>
    );
};

/**
 * Full-width "hero" card: big current temperature + weather icon,
 * and a single line of secondary values below.
 */
const CurrentTemperatureCard: React.FC<Props> = ({
    temperature,
    apparentTemperature,
    max,
    min,
    weatherCode,
}) => {
    const { t } = useTranslation();

    return (
        <UI.Paper p="$5" gap="$3">
            <UI.XStack items="center" justify="space-between" gap="$3">
                <UI.YStack flex={1} gap="$1">
                    <Format.Temp
                        fontSize="$12"
                        lineHeight="$12"
                        fontWeight="300"
                        value={temperature ?? apparentTemperature}
                    />
                    <Format.WmoCode fontSize="$4" value={weatherCode} />
                </UI.YStack>

                <Format.WmoIcon size={88} strokeWidth={1} value={weatherCode} />
            </UI.XStack>

            <UI.XStack gap="$4" flexWrap="wrap">
                <LabelTemp label={t("meteo.glossary.apparent_temperature")} value={apparentTemperature} />
                <LabelTemp label={t("meteo.glossary.temperature_2m_max")} value={max} />
                <LabelTemp label={t("meteo.glossary.temperature_2m_min")} value={min} />
            </UI.XStack>
        </UI.Paper>
    );
};

export default React.memo(CurrentTemperatureCard);
