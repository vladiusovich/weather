import {
    Dialog,
    DialogOverlay,
    DialogContent,
    XStack,
} from "tamagui";
import { ReactNode } from "react";
import Button from "../button/Button";

const TRANSITION = {
    preset: "quicker",
    opacity: { preset: "quicker", spring: { overshootClamping: true } },
} as const;

// TODO: bad implementation
type ModalDialogProps = {
    open?: boolean;
    title?: string;
    description?: string;
    children?: ReactNode;
    cancelText?: string;
    confirmText?: string;
    onCancel?: () => void;
    onConfirm?: () => void;
    showFooter?: boolean;
};

const Modal = ({
    open,
    title,
    description,
    children,
    cancelText = "Cancel",
    confirmText = "OK",
    onCancel,
    onConfirm,
    showFooter = true,
}: ModalDialogProps) => {
    const onOpenChange = (isOpen: boolean) => {
        if (!isOpen && onCancel) {
            onCancel();
        }
    };

    return (
        <Dialog modal open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <DialogOverlay
                    key="overlay"
                    bg="shadow6"
                    transition={{ ...TRANSITION, properties: "transform, opacity" }}
                    opacity="1 enter:0 exit:0"
                />

                <Dialog.FocusScope focusOnIdle>
                    <DialogContent
                        bordered
                        elevate
                        minW={300}
                        transition={TRANSITION}
                        y="0 enter:20px exit:10px"
                        opacity="1 enter:0 exit:0"
                        scale="1 exit:0.95"
                    >
                        {title && <Dialog.Title size="6">{title}</Dialog.Title>}
                        {description && (
                            <Dialog.Description>
                                {description}
                            </Dialog.Description>
                        )}

                        {children}
                        {showFooter && (
                            <XStack justify="flex-end" gap="2" mt="4">
                                <Dialog.Close asChild>
                                    <Button onPress={onCancel}>
                                        {cancelText}
                                    </Button>
                                </Dialog.Close>
                                <Dialog.Close asChild>
                                    <Button onPress={onConfirm}>
                                        {confirmText}
                                    </Button>
                                </Dialog.Close>
                            </XStack>
                        )}

                        {/* <Unspaced>
                            <Dialog.Close asChild>
                                <Button position="absolute" r={0} size="2" icon={X} />
                            </Dialog.Close>
                        </Unspaced> */}
                    </DialogContent>
                </Dialog.FocusScope>
            </Dialog.Portal>
        </Dialog>
    );
};

export default Modal;
