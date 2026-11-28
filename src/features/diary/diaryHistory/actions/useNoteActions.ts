import { useCallback, useState } from "react";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import useAppContext from "@hooks/useAppContext";
import { DiaryHistoryItem } from "@appTypes/diary/DiaryHistoryItem";

/** Edit on tap; long press opens NoteActionsSheet for the pressed note */
const useNoteActions = () => {
    const router = useRouter();
    const { appStore } = useAppContext();
    const [menuNote, setMenuNote] = useState<DiaryHistoryItem | null>(null);

    const edit = useCallback((item: DiaryHistoryItem) => {
        router.push({ pathname: "/diary/newDiary", params: { id: item.id } });
    }, [router]);

    const remove = useCallback((item: DiaryHistoryItem) => {
        appStore.diary.history.deleteNote(item.id);
    }, [appStore]);

    const openMenu = useCallback((item: DiaryHistoryItem) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => { });
        setMenuNote(item);
    }, []);

    const closeMenu = useCallback(() => setMenuNote(null), []);

    return { edit, remove, menuNote, openMenu, closeMenu };
};

export default useNoteActions;
