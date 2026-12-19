import {
    Dialog,
    DialogOverlay,
    DialogContent,
    XStack,
} from "tamagui";
import { ReactNode } from "react";
import Button from "../button/Button";

// The window springs into place while it and the overlay fade in. Both close in the same time and without a spring:
// a spring needs about a second to settle, and the window stays on the screen until its animation is over.
const TRANSITION = {
    preset: "quick",
    opacity: "200ms ease-out",
    properties: "transform, opacity",
    exit: "transform 180ms ease-in, opacity 180ms ease-in",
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
                    bg="shadow-6"
                    transition={TRANSITION}
                    opacity="1 enter:0 exit:0"
                />

                <Dialog.FocusScope focusOnIdle>
                    <DialogContent
                        bordered
                        elevate
                        minW={300}
                        transition={TRANSITION}
                        y="0 enter:40px exit:20px"
                        opacity="1 enter:0 exit:0"
                        scale="1 enter:0.9 exit:0.95"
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
