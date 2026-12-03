import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import useSymptomTranslation from "@shared/components/format/symptom/useSymptomTranslation";
import { NO_SYMPTOMS_ID } from "@appTypes/diary/DiaryFilter";
import { NoteSymptomOption } from "../utils/filterNotes";

/** What a symptom option is called in the filter; the "no symptoms" option gets its list label */
const useSymptomOptionLabel = () => {
    const { t } = useTranslation();
    const { getTranslate } = useSymptomTranslation();

    return useCallback((o: Pick<NoteSymptomOption, "id" | "name" | "code">) => (
        o.id === NO_SYMPTOMS_ID ? t("screens.diary.noSymptoms") : getTranslate(o)
    ), [t, getTranslate]);
};

export default useSymptomOptionLabel;
