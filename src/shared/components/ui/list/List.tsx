import React from "react";
import { ListItem, ListItemProps as TamaguiListItemProps, SizableText, YGroup } from "tamagui";
import type { ControlSize } from "@theme/sizing";

export type ListItemProps = TamaguiListItemProps;

export interface ListProps {
    items: ListItemProps[];
};

const SIZE: ControlSize = "xl";

const defaultProps = {
    size: SIZE,
    // space between the icons and the text
    gap: "2",
    bg: "surfaceCard hover:surfaceHighlight press:surfaceHighlight",
} as const;

// own texts instead of the ones ListItem creates from strings: in v3 those give the title
// and the subtitle the same size and don't cut a long line on native
const renderTitle = (title: React.ReactNode) => typeof title === "string"
    ? <SizableText size="5" numberOfLines={1}>{title}</SizableText>
    : title;

const renderSubtitle = (subTitle: React.ReactNode) => typeof subTitle === "string"
    ? <SizableText size="4" numberOfLines={1} opacity={0.6}>{subTitle}</SizableText>
    : subTitle;

const List: React.FC<ListProps> = ({ items = [] }) => {
    return (
        // v2: Group no longer passes its radius to the first/last item, so clip the items instead
        <YGroup rounded="7" gap="1" overflow="hidden">
            {items.map((i, index) => {
                return (
                    <YGroup.Item key={(i.id as string | undefined) ?? index}>
                        <ListItem
                            {...defaultProps}
                            {...i}
                            title={renderTitle(i.title)}
                            subTitle={renderSubtitle(i.subTitle)}
                        />
                    </YGroup.Item>
                );
            })}
        </YGroup>
    );
};

export default List;
