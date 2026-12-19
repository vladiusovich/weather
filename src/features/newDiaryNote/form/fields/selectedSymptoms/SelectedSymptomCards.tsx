import { observer } from "mobx-react-lite";
import React from "react";
import { useFormContext } from "@shared/form/formStore/FormContext";
import SymptomCard from "./symptomCard/SymptomCard";
import NewNoteFormStore from "../../../store/NewNoteFormStore";
import { useTranslation } from "react-i18next";
import EmptySymptomsList from "./emptyList/EmptySymptomsList";
import UI from "@shared/components/ui";

const SelectedSymptomCards: React.FC = () => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();

    // a "feeling good" note has nothing to score
    if (newNoteFormStore.values.feelingGood) {
        return null;
    }

    const symptoms = newNoteFormStore.selectedSymptoms;

    return (
        <UI.YStack gap="2">
            <UI.Typo.H6 color={"textSecondary"} fontWeight={900}>
                {t("screens.newDiaryNote.selectedSymptomsSection.header")}
            </UI.Typo.H6>
            {symptoms.length === 0
                ? <EmptySymptomsList />
                : symptoms.map(s => (<SymptomCard key={s.id} {...s} />))
            }
        </UI.YStack>
    );
};

export default observer(SelectedSymptomCards);
