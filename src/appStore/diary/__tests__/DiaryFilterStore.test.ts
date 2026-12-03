import DiaryFilterStore from "../DiaryFilterStore";
import { EMPTY_DIARY_FILTER } from "@appTypes/diary/DiaryFilter";

describe("DiaryFilterStore", () => {
    it("starts empty", () => {
        const diaryFilterStore = new DiaryFilterStore();

        expect(diaryFilterStore.value).toEqual(EMPTY_DIARY_FILTER);
        expect(diaryFilterStore.isActive).toBe(false);
    });

    it("counts applied criteria and trims the query", () => {
        const diaryFilterStore = new DiaryFilterStore();

        diaryFilterStore.apply({ symptomIds: ["s1", "s2"], period: "month", range: null, query: "  walk " });

        expect(diaryFilterStore.value.query).toBe("walk");
        expect(diaryFilterStore.activeCount).toBe(3);
        expect(diaryFilterStore.isActive).toBe(true);
    });

    it("treats a blank query as no criterion", () => {
        const diaryFilterStore = new DiaryFilterStore();

        diaryFilterStore.apply({ ...EMPTY_DIARY_FILTER, query: "   " });

        expect(diaryFilterStore.isActive).toBe(false);
    });

    it("keeps the days only for a custom period", () => {
        const diaryFilterStore = new DiaryFilterStore();
        const range = { from: "2026-11-01", to: "2026-11-15" };

        diaryFilterStore.apply({ ...EMPTY_DIARY_FILTER, period: "custom", range });
        expect(diaryFilterStore.value.range).toEqual(range);

        diaryFilterStore.apply({ ...EMPTY_DIARY_FILTER, period: "week", range });
        expect(diaryFilterStore.value.range).toBeNull();
    });

    it("drops a custom period without days", () => {
        const diaryFilterStore = new DiaryFilterStore();

        diaryFilterStore.apply({ ...EMPTY_DIARY_FILTER, period: "custom", range: null });
        expect(diaryFilterStore.value.period).toBe("all");

        diaryFilterStore.apply({ ...EMPTY_DIARY_FILTER, period: "custom", range: { from: null, to: null } });

        expect(diaryFilterStore.value.period).toBe("all");
        expect(diaryFilterStore.isActive).toBe(false);
    });

    it("resets to the empty filter", () => {
        const diaryFilterStore = new DiaryFilterStore();
        diaryFilterStore.apply({ symptomIds: ["s1"], period: "week", range: null, query: "" });

        diaryFilterStore.reset();

        expect(diaryFilterStore.value).toEqual(EMPTY_DIARY_FILTER);
    });

    it("opens and closes the sheet", () => {
        const diaryFilterStore = new DiaryFilterStore();

        diaryFilterStore.openSheet();
        expect(diaryFilterStore.isSheetOpen).toBe(true);

        diaryFilterStore.closeSheet();
        expect(diaryFilterStore.isSheetOpen).toBe(false);
    });
});
