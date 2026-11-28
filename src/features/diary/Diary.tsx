import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { RefreshControl, ScrollView } from "react-native";
import useAppContext from "@hooks/useAppContext";
import DiaryHistory from "./diaryHistory/DiaryHistory";
import NewNoteButton from "./diaryHistory/actions/NewNoteButton";
import useRefreshController from "@hooks/useRefreshController";
import { View } from "tamagui";
import NoData from "./common/noData/NoData";
import UI from "src/shared/components/ui";
import { useScreenBottomInset } from "src/shared/components/ui/layoutWrapper/LayoutWrapper";

const Diary = () => {
    const { appStore } = useAppContext();

    useEffect(() => {
        appStore.diary.history.fetch();
    }, [appStore.diary.history]);

    const { refreshing, handleRefresh } = useRefreshController(() => {
        return appStore.diary.history.fetch();
    });

    const history = appStore.diary.history.data;
    const bottomInset = useScreenBottomInset();

    if (history.length === 0) {
        return (
            <UI.ScreenWrapper>
                <View flex={1}>
                    <NoData />
                </View>
                <NewNoteButton />
            </UI.ScreenWrapper>
        );
    }

    return (
        // the list pads itself so it can scroll under the floating tab bar
        <UI.ScreenWrapper bottomInset={false}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: bottomInset }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
            >
                <DiaryHistory />
            </ScrollView>
            <NewNoteButton />
        </UI.ScreenWrapper>
    );
};

export default observer(Diary);
