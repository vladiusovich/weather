import React, { useCallback, useMemo } from "react";
import { observer } from "mobx-react-lite";
import { RefreshControl, SectionList, SectionListRenderItem } from "react-native";
import useAppContext from "@hooks/useAppContext";
import useRefreshController from "@hooks/useRefreshController";
import UI from "src/shared/components/ui";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";
import HistoryItem from "./historyItem/HistoryItem";
import DayHeader from "./dayHeader/DayHeader";
import DiaryHistorySkeleton from "./DiaryHistorySkeleton";
import NoData from "../common/noData/NoData";
import useNoteActions from "./actions/useNoteActions";
import NoteActionsSheet from "./actions/NoteActionsSheet";
import { DiaryDaySection, groupByDay } from "../utils/groupByDay";

const ItemSeparator = () => <UI.View height="$0.75" />;

interface DiaryHistoryProps {
    /** Space to keep free under the last card (tab bar + floating button) */
    bottomPadding: number;
}

const DiaryHistory: React.FC<DiaryHistoryProps> = ({ bottomPadding }) => {
    const { appStore } = useAppContext();
    const historyStore = appStore.diary.history;
    const history = historyStore.data;

    const sections = useMemo(() => groupByDay(history), [history]);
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

    const isFirstLoad = !historyStore.isLoaded;

    return (
        <>
            <SectionList
                sections={isFirstLoad ? [] : sections}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                renderSectionHeader={renderSectionHeader}
                stickySectionHeadersEnabled
                ItemSeparatorComponent={ItemSeparator}
                // pull-to-refresh also works on the empty state
                ListEmptyComponent={isFirstLoad ? <DiaryHistorySkeleton /> : <NoData />}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: bottomPadding, flexGrow: 1 }}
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
