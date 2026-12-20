import { H1, H2, H3, H4, H5, H6, Paragraph, SizableText, styled, Text } from "tamagui";

// headings are two steps smaller than in Tamagui
const Typo = {
    H1: styled(H1, { size: "8" }),
    H2: styled(H2, { size: "7" }),
    H3: styled(H3, { size: "6" }),
    H4: styled(H4, { size: "5" }),
    H5: styled(H5, { size: "4" }),
    H6: styled(H6, { size: "3" }),
    Paragraph,
    SizableText,
    Text,
};

export default Typo;
