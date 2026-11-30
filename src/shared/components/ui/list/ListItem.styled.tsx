import { ListItem, styled } from "tamagui";

// Tamagui v2 dropped useListItem and the separate ListItemFrame/Title/Subtitle/Text exports,
// so the parts can no longer be swapped one by one: style the whole item instead.
// For the parts use ListItem.Frame / ListItem.Title / ListItem.Subtitle / ListItem.Text.
// TODO: not used yet
export const StyledListItem = styled(ListItem, {
    bg: "$background02",
});
