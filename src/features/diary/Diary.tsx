import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import useAppContext from "@hooks/useAppContext";
import DiaryHistory from "./diaryHistory/DiaryHistory";
import NewNoteButton from "./diaryHistory/actions/NewNoteButton";
import UI from "src/shared/components/ui";
import DiaryNoticeBanner from "./notice/DiaryNoticeBanner";
import { useScreenBottomInset } from "src/shared/components/ui/layoutWrapper/LayoutWrapper";

const Diary = () => {
    const { appStore } = useAppContext();
    const bottomInset = useScreenBottomInset();

    useEffect(() => {
        appStore.diary.history.fetch();
    }, [appStore.diary.history]);

    const hasNotes = appStore.diary.history.data.length > 0;

    return (
        // the list pads itself so it can scroll under the floating tab bar
        <UI.ScreenWrapper bottomInset={false}>
            <DiaryHistory bottomPadding={bottomInset} />
            {/* the empty state has its own call to action */}
            {hasNotes && <NewNoteButton />}
            <DiaryNoticeBanner />
        </UI.ScreenWrapper>
    );
};

export default observer(Diary);
