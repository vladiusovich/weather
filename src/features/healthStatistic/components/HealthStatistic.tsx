import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import UI from "src/shared/components/ui";
import { View } from "react-native";
import Charts from "src/shared/components/charts";
import useHealthStatisticContext from "../hook/useHealthStatisticContext";

const getRandom = (min: number, max: number) =>
    Math.floor(Math.random() * (Math.floor(max) - Math.ceil(min) + 1) + Math.ceil(min));

const generateData = (daysCount: number, startDate: Date, min: number, max: number) =>
    Array.from({ length: daysCount }, (_, i) => ({
        x: new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i),
        y: getRandom(min, max),
    }));

const daysCount = 100;
const startDate = new Date(2025, 9, 1);

const dataL2 = generateData(daysCount, startDate, -105, 5);

const HealthStatistic = (() => {
    const { Provider, store } = useHealthStatisticContext();

    useEffect(() => {
        store.fetch();
    }, [store]);

    const data = (store.data ?? []).map(i => ({ x: i.date, y: i.averageSymptomsPain }));

    const sets = [
        {
            data,
            color: "#76b537ff",
        }
    ];

    return (
        <Provider>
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
            </UI.ScreenWrapper >
        </Provider>
    );
});

export default observer(HealthStatistic);