import React from "react";
import { ListItem, ListItemProps as TamaguiListItemProps, SizableText, View, YGroup } from "tamagui";
import { type ControlSize, sizing } from "@theme/sizing";

export type ListItemProps = TamaguiListItemProps;

export interface ListProps {
    items: ListItemProps[];
};

const SIZE = "xl" satisfies ControlSize;

// the line starts and ends where the content of an item does.
// It is a plain view with a height of its own: Separator has flex and zero height, it is drawn by a border
const SEPARATOR_INSET = sizing.sizes[SIZE].paddingInline;

const defaultProps = {
    size: SIZE,
    // a bit taller than the size gives
    py: "3-5",
    // space between the icons and the text
    gap: "2",
    bg: "surfaceCard hover:surfaceHighlight press:surfaceHighlight",
} as const;

// own texts instead of the ones ListItem creates from strings: in v3 those give the title
// and the subtitle the same size and don't cut a long line on native
const renderTitle = (title: React.ReactNode) => typeof title === "string"
    ? <SizableText size="2" numberOfLines={1}>{title}</SizableText>
    : title;

const renderSubtitle = (subTitle: React.ReactNode) => typeof subTitle === "string"
    ? <SizableText size="1" numberOfLines={1} opacity={0.6}>{subTitle}</SizableText>
    : subTitle;

const List: React.FC<ListProps> = ({ items = [] }) => {
    return (
        // v2: Group no longer passes its radius to the first/last item, so clip the items instead
        <YGroup rounded="7" bg="surfaceCard" overflow="hidden">
            {items.map((i, index) => {
                return (
                    <React.Fragment key={(i.id as string | undefined) ?? index}>
                        {index > 0 && <View h="px" mx={SEPARATOR_INSET} bg="surfaceHighlight" />}
                        <YGroup.Item>
                            <ListItem
                                {...defaultProps}
                                {...i}
                                title={renderTitle(i.title)}
                                subTitle={renderSubtitle(i.subTitle)}
                            />
                        </YGroup.Item>
                    </React.Fragment>
                );
            })}
        </YGroup>
    );
};

export default List;
