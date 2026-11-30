import domtoimage from "dom-to-image";
import { ComponentRef, RefObject } from "react";
import { Platform, View } from "react-native";
import { Asset } from "expo-media-library";
import { captureRef } from "react-native-view-shot";

const saveFileWeb = async (view: ComponentRef<typeof View> | null) => {
    try {
        const dataUrl = await domtoimage.toJpeg(view, {
            quality: 0.95,
            width: 320,
            height: 440,
        });

        let link = document.createElement("a");
        link.download = "sticker-smash.jpeg";
        link.href = dataUrl;
        link.click();
    } catch (e) {
        console.error(e);
    }
};

const saveFileNative = async (imageRef: RefObject<ComponentRef<typeof View> | null>) => {
    try {
        const localUri = await captureRef(imageRef, {
            height: 440,
            quality: 1,
        });

        await Asset.create(localUri);
    } catch (e) {
        console.error(e);
    }
};

// TODO: Implement saveFileAsync function
const saveFileAsync = async (imageRef: RefObject<ComponentRef<typeof View> | null>) => {
    if (Platform.OS === "web") {
        saveFileWeb(imageRef?.current);
    } else {
        saveFileNative(imageRef);
    }
};

export { saveFileAsync };
