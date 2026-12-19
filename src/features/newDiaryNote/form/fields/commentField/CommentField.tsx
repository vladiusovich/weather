import { observer } from "mobx-react-lite";
import React from "react";
import UI from "@shared/components/ui";
import Form from "@shared/form/index";
import { useTranslation } from "react-i18next";
import { useFormContext } from "@shared/form/formStore/FormContext";
import NewNoteFormStore, { COMMENT_MAX_LENGTH } from "@features/newDiaryNote/store/NewNoteFormStore";

const CommentField: React.FC = () => {
    const { t } = useTranslation();
    const newNoteFormStore = useFormContext<NewNoteFormStore>();
    const length = newNoteFormStore.values.comment?.length ?? 0;

    return (
        <UI.YStack gap="1-5">
            <UI.Typo.H6 color={"textSecondary"} fontWeight={900}>
                {t("screens.newDiaryNote.fields.comment.title")}
            </UI.Typo.H6>
            <Form.Field
                component={UI.TextArea}
                name='comment'
                placeholder={t("screens.newDiaryNote.fields.comment.placeholder")}
                bg={"transparent"}
                maxLength={COMMENT_MAX_LENGTH}
            />
            <UI.Typo.Text
                self="flex-end"
                fontSize="1"
                color={length >= COMMENT_MAX_LENGTH ? "red-10" : "textFaint"}
            >
                {`${length}/${COMMENT_MAX_LENGTH}`}
            </UI.Typo.Text>
        </UI.YStack>
    );
};

export default observer(CommentField);
