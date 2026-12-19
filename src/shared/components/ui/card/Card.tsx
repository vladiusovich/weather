import { styled, withStaticProperties } from "tamagui";
import { CardFooter, CardFrame, CardHeader } from "tamagui/unstyled";

const StyledCard = styled(CardFrame, {
    bg: "surfaceCard",
    rounded: "4",
});

const Card = withStaticProperties(StyledCard, {
    Header: CardHeader,
    Footer: CardFooter,
});

export default Card;
