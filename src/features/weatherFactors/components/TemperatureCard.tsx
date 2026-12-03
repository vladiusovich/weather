import React from "react";
import { observer } from "mobx-react-lite";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ChevronRight, Thermometer } from "@tamagui/lucide-icons-2";
import UI from "@shared/components/ui";
import useTemperature from "../hooks/useTemperature";
import { formatTemperature } from "../utils/temperature.utils";
import TemperatureDayRow from "./TemperatureDayRow";

/**
 * Card on the weather screen; opens the temperature screen on press. Hidden while there is no data.
 * ┌──────────────────────────────────────────────┐
 * │ 🌡 Перепады температуры                −2°  › │
 * │ Сегодня  ● Спокойно              −1.3° к вчера │
 * │ Завтра   ● Заметное похолодание  −6.4° к вчера │
 * └──────────────────────────────────────────────┘
 */
const TemperatureCard: React.FC = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const { current, outlook } = useTemperature();

    if (!current) {
        return null;
    }

    return (
        <UI.Paper gap="$2.5" onPress={() => router.push("/temperature")} pressStyle={{ opacity: 0.7 }}>
            <UI.XStack gap="$2" items="center">
                <Thermometer size={18} strokeWidth={1.5} />
                <UI.Typo.Text flex={1} fontSize="$4" fontWeight="600">{t("meteo.temperature.title")}</UI.Typo.Text>
                <UI.Typo.Text fontSize="$5" fontWeight="600">{formatTemperature(current.value)}</UI.Typo.Text>
                <ChevronRight size={16} opacity={0.5} />
            </UI.XStack>

            <TemperatureDayRow label={t("meteo.pressure.today")} day={outlook.today} />
            <TemperatureDayRow label={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} />
        </UI.Paper>
    );
};

export default observer(TemperatureCard);
