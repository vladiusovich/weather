import React, { useCallback, useMemo } from "react";
import { observer } from "mobx-react-lite";
import { RefreshControl, SectionList, SectionListRenderItem } from "react-native";
import useAppContext from "@hooks/useAppContext";
import useRefreshController from "@hooks/useRefreshController";
import UI from "@shared/components/ui";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";
import HistoryItem from "./historyItem/HistoryItem";
import DayHeader from "./dayHeader/DayHeader";
import DiaryHistorySkeleton from "./DiaryHistorySkeleton";
import NoData from "../common/noData/NoData";
import useNoteActions from "./actions/useNoteActions";
import NoteActionsSheet from "./actions/NoteActionsSheet";
import { DiaryDaySection, groupByDay } from "../utils/groupByDay";
import NoMatches from "../filter/NoMatches";

const ItemSeparator = () => <UI.View height="$0.75" />;
const keyExtractor = (item: DiaryHistoryItem) => item.id;

interface DiaryHistoryProps {
    /** Notes to show, already filtered */
    notes: DiaryHistoryItem[];
    /** Space to keep free under the last card (tab bar + floating button) */
    bottomPadding: number;
}

const DiaryHistory: React.FC<DiaryHistoryProps> = ({ notes, bottomPadding }) => {
    const { appStore } = useAppContext();
    const historyStore = appStore.diary.history;

    const sections = useMemo(() => groupByDay(notes), [notes]);
    const { edit, remove, menuNote, openMenu, closeMenu } = useNoteActions();

    const { refreshing, handleRefresh } = useRefreshController(() => historyStore.fetch());

    const renderItem: SectionListRenderItem<DiaryHistoryItem, DiaryDaySection> = useCallback(
        ({ item }) => <HistoryItem data={item} onPress={edit} onLongPress={openMenu} />,
        [edit, openMenu],
    );

    const renderSectionHeader = useCallback(
        ({ section }: { section: DiaryDaySection }) => <DayHeader dayKey={section.key} />,
        [],
    );

    const contentContainerStyle = useMemo(() => ({ paddingBottom: bottomPadding, flexGrow: 1 }), [bottomPadding]);

    const isFirstLoad = !historyStore.isLoaded;
    // the diary has notes, the filter hides them all
    const isFilteredOut = historyStore.data.length > 0 && appStore.diary.diaryFilterStore.isActive;

    return (
        <>
            <SectionList
                sections={isFirstLoad ? [] : sections}
                keyExtractor={keyExtractor}
                renderItem={renderItem}
                renderSectionHeader={renderSectionHeader}
                stickySectionHeadersEnabled
                ItemSeparatorComponent={ItemSeparator}
                // pull-to-refresh also works on the empty state
                ListEmptyComponent={isFirstLoad ? <DiaryHistorySkeleton /> : isFilteredOut ? <NoMatches /> : <NoData />}
                showsVerticalScrollIndicator={false}
                // cards are heavy (Tamagui + chips): render fewer per batch so each batch stays short
                initialNumToRender={6}
                maxToRenderPerBatch={4}
                updateCellsBatchingPeriod={80}
                windowSize={7}
                contentContainerStyle={contentContainerStyle}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
            />
            <NoteActionsSheet
                note={menuNote}
                onClose={closeMenu}
                onEdit={edit}
                onDelete={remove}
            />
        </>
    );
};

export default observer(DiaryHistory);
