import React from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import UI from "@shared/components/ui";
import { FACTOR_LEVEL_COLORS } from "@shared/components/weatherFactor/levelColors";
import useFactorDetail from "../hooks/useFactorDetail";
import { DayLoad, orderFactors } from "../utils/weatherLoad.utils";
import FactorRow from "./FactorRow";
import LevelMeter from "./LevelMeter";

type Props = {
    title: string;
    load: DayLoad;
};

/**
 * Tomorrow                      High
 * 21.12
 * ▬▬▬▬▬▬▬▬ ▬▬▬▬▬▬▬▬ ▬▬▬▬▬▬▬▬
 * ● Pressure                       ›     the worst factors first
 *   −6.2 mm Hg in 24 h
 * ● Air quality                    ›
 *   index up to 45
 */
const DayLoadCard: React.FC<Props> = ({ title, load }) => {
    const { t } = useTranslation();
    const getFactorDetail = useFactorDetail();
    const { day, factors, levels, index: { level } } = load;

    return (
        <UI.Paper gap="3">
            <UI.XStack gap="2" items="center" justify="space-between">
                <UI.YStack>
                    <UI.Typo.Text fontSize="3" fontWeight="600">{title}</UI.Typo.Text>
                    <UI.Typo.Text fontSize="1" opacity={0.6}>{dayjs(day).format("DD.MM")}</UI.Typo.Text>
                </UI.YStack>
                <UI.Typo.Text fontSize="3" fontWeight="700" color={level ? FACTOR_LEVEL_COLORS[level] : "textMuted"}>
                    {level ? t(`meteo.weatherLoad.levels.${level}`) : t("meteo.pressure.noData")}
                </UI.Typo.Text>
            </UI.XStack>

            <LevelMeter level={level} />

            <UI.YStack>
                {orderFactors(levels).map(factor => (
                    <FactorRow
                        key={factor}
                        factor={factor}
                        level={levels[factor] ?? null}
                        detail={getFactorDetail(factor, factors)}
                    />
                ))}
            </UI.YStack>
        </UI.Paper>
    );
};

export default DayLoadCard;
