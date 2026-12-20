import React from "react";
import { observer } from "mobx-react-lite";
import UI from "@shared/components/ui";
import UiSection from "../UiSection";
import useModalController from "@hooks/useModalController";

const Overlays: React.FC = () => {
    const sheet = useModalController();
    const modal = useModalController();
    const confirm = useModalController();
    const destructive = useModalController();

    return (
        <UiSection header="Sheet, Modal, ConfirmSheet" description="Tap to open">
            <UI.XStack gap="2" flexWrap="wrap">
                <UI.Button onPress={sheet.onOpen}>Sheet</UI.Button>
                <UI.Button onPress={modal.onOpen}>Modal</UI.Button>
                <UI.Button onPress={confirm.onOpen}>Confirm</UI.Button>
                <UI.Button onPress={destructive.onOpen}>Destructive</UI.Button>
            </UI.XStack>

            <UI.SheetView open={sheet.open} onClose={sheet.onClose}>
                <UI.YStack gap="2">
                    <UI.Typo.H6>Sheet view</UI.Typo.H6>
                    <UI.Typo.Text fontSize="2" color="textMuted">Any content goes here</UI.Typo.Text>
                </UI.YStack>
            </UI.SheetView>

            <UI.Modal
                open={modal.open}
                title="Modal"
                description="Some description"
                onConfirm={modal.onClose}
                onCancel={modal.onClose}
            >
                <UI.Typo.Text fontSize="2">Modal content</UI.Typo.Text>
            </UI.Modal>

            <UI.ConfirmSheet
                open={confirm.open}
                title="Save changes?"
                description="Your edits will be applied"
                onConfirm={() => { }}
                onClose={confirm.onClose}
            />

            <UI.ConfirmSheet
                open={destructive.open}
                title="Delete entry?"
                description="This cannot be undone"
                confirmText="Delete"
                destructive
                onConfirm={() => { }}
                onClose={destructive.onClose}
            />
        </UiSection>
    );
};

export default observer(Overlays);
