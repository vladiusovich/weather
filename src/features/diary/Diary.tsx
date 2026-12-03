import React, { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import useAppContext from "@hooks/useAppContext";
import DiaryHistory from "./diaryHistory/DiaryHistory";
import NewNoteButton from "./diaryHistory/actions/NewNoteButton";
import UI from "@shared/components/ui";
import DiaryNoticeBanner from "./notice/DiaryNoticeBanner";
import { useScreenBottomInset } from "@shared/components/ui/layoutWrapper/LayoutWrapper";
import DiaryFilterBar from "./filter/DiaryFilterBar";
import DiaryFilterSheet from "./filter/DiaryFilterSheet";
import { filterNotes } from "./utils/filterNotes";
import useSymptomTranslation from "@shared/components/format/symptom/useSymptomTranslation";

const Diary = () => {
    const { t } = useTranslation();
    const { appStore } = useAppContext();
    const { getTranslate } = useSymptomTranslation();
    const bottomInset = useScreenBottomInset();
    const notes = appStore.diary.history.data;
    const filter = appStore.diary.diaryFilterStore.value;

    useEffect(() => {
        appStore.diary.history.fetch();
    }, [appStore.diary.history]);

    // the search also looks at symptom names as they are shown, so it follows the language
    const filteredNotes = useMemo(() => filterNotes(notes, filter, {
        getSymptomLabel: getTranslate,
        noSymptomsLabel: t("screens.diary.noSymptoms"),
    }), [notes, filter, getTranslate, t]);
    const hasNotes = notes.length > 0;

    return (
        // the list pads itself so it can scroll under the floating tab bar
        <UI.ScreenWrapper bottomInset={false}>
            <DiaryFilterBar shown={filteredNotes.length} total={notes.length} />
            <DiaryHistory notes={filteredNotes} bottomPadding={bottomInset} />
            {/* the empty state has its own call to action */}
            {hasNotes && <NewNoteButton />}
            <DiaryNoticeBanner />
            <DiaryFilterSheet />
        </UI.ScreenWrapper>
    );
};

export default observer(Diary);
