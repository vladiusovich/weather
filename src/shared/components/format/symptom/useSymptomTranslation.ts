import { useCallback } from "react";
import { findTranslation } from "@utils/i18n/i18n.helper";
import { useTranslation } from "react-i18next";

type SymptomSearchData = {
    name: string;
    code?: string | null;
};

const useSymptomTranslation = () => {
    const { t, i18n } = useTranslation();

    // stable while the language is the same, so callers can memoize on it
    const getTranslate = useCallback(({ name, code }: SymptomSearchData) => {
        return findTranslation(
            i18n, t,
            [`common.symptomCodes.${code}`, `common.symptomCodes.${name}`],
            name
        );
    }, [i18n, t]);

    return {
        getTranslate
    };
};

export default useSymptomTranslation;
