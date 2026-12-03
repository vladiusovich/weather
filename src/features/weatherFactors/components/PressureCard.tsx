import React from "react";
import { observer } from "mobx-react-lite";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ChevronRight, Gauge } from "@tamagui/lucide-icons-2";
import UI from "@shared/components/ui";
import usePressure from "../hooks/usePressure";
import { formatPressure } from "../utils/pressureUnits";
import PressureDayRow from "./PressureDayRow";

/**
 * Card on the weather screen; opens the pressure screen on press. Hidden while there is no data.
 * ┌─────────────────────────────────────────┐
 * │ ◔ Давление            758 мм рт. ст.  › │
 * │ Сегодня  ● Спокойно          −1.2 за сутки │
 * │ Завтра   ● Сильный перепад    −4.6 за 3 ч  │
 * └─────────────────────────────────────────┘
 */
const PressureCard: React.FC = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const { current, outlook, unit } = usePressure();

    if (!current) {
        return null;
    }

    return (
        <UI.Paper gap="$2.5" onPress={() => router.push("/pressure")} pressStyle={{ opacity: 0.7 }}>
            <UI.XStack gap="$2" items="center">
                <Gauge size={18} strokeWidth={1.5} />
                <UI.Typo.Text flex={1} fontSize="$4" fontWeight="600">{t("meteo.pressure.title")}</UI.Typo.Text>
                <UI.Typo.Text fontSize="$5" fontWeight="600">{formatPressure(current.pressure, unit)}</UI.Typo.Text>
                <UI.Typo.Text fontSize="$2" opacity={0.7}>{t(`meteo.pressure.unit.${unit}`)}</UI.Typo.Text>
                <ChevronRight size={16} opacity={0.5} />
            </UI.XStack>

            <PressureDayRow label={t("meteo.pressure.today")} day={outlook.today} unit={unit} />
            <PressureDayRow label={t("meteo.pressure.tomorrow")} day={outlook.tomorrow} unit={unit} />
        </UI.Paper>
    );
};

export default observer(PressureCard);
