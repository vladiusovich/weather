
import { Pressable } from "react-native";
import * as Haptics from "expo-haptics";
import { useTheme, YStack } from "tamagui";

interface TabButtonProps {
    route: any;
    isFocused: boolean;
    options: any;
    onPress: () => void;
    onLongPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({
    route,
    isFocused,
    options,
    onPress,
    onLongPress,
}) => {
    const theme = useTheme();

    const IconComponent = options.tabBarIcon;

    const handlePress = () => {
        // light "tick"; ignore platforms without haptics (e.g. web)
        Haptics.selectionAsync().catch(() => {});
        onPress();
    };

    return (
        <Pressable
            onPress={handlePress}
            onLongPress={onLongPress}
            style={{ flex: 1 }}
            hitSlop={25}
        >
            <YStack
                flex={1}
                items="center"
                justify="center"
            >
                {IconComponent && (
                    <IconComponent
                        color={isFocused ? theme.accent7 : theme.gray11?.val ?? theme.color?.val}
                    />
                )}
            </YStack>
        </Pressable >
    );
};
export default TabButton;
