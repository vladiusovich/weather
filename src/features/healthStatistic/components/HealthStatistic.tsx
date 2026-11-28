import React, { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import UI from "src/shared/components/ui";
import { View } from "react-native";
import Charts from "src/shared/components/charts";
import useAppContext from "@hooks/useAppContext";
import HealthStatisticStore from "../store/HealthStatisticStore";
import DiaryStatisticService from "../service/DiaryStatisticService";

const HealthStatistic = (() => {
    const { t } = useTranslation();
    const { unitOfWork } = useAppContext();

    const [store] = useState(() => new HealthStatisticStore({
        diaryStatisticService: new DiaryStatisticService(unitOfWork),
    }));

    useEffect(() => {
        store.fetch();
    }, [store]);

    const sets = useMemo(() => [
        {
            data: store.data.map(i => ({ x: new Date(i.date), y: i.averageSymptomsPain })),
            color: "#76b537ff",
        },
    ], [store.data]);

    if (store.error) {
        return (
            <UI.ScreenWrapper
                Component={View}
            >
                <UI.FallbackMessage
                    header={t("screens.healthStatistic.errors.header")}
                    description={t("screens.healthStatistic.errors.description")}
                    actions={[{
                        children: t("screens.healthStatistic.errors.submit"),
                        onPress: () => store.fetch(),
                        mt: "$3",
                    }]}
                />
            </UI.ScreenWrapper>
        );
    }

    return (
        <UI.ScreenWrapper
            Component={View}
        >
            <UI.Paper>
                <Charts.LineChart
                    height={500}
                    dataSet={sets}
                    xKind='time'
                    enableGestures={true}
                />
            </UI.Paper>
        </UI.ScreenWrapper>
    );
});

export default observer(HealthStatistic);
