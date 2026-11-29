import XStack from "./stack/XStack";
import YStack from "./stack/YStack";
import ZStack from "./stack/ZStack";
import Card from "./card/Card";
import Button from "./button/Button";
import Modal from "./modal/Modal";
import ScrollView from "./scrollView/ScrollView";
import Loader from "./loader/Loader";
import Skeleton from "./skeleton/Skeleton";

// TODO: refactor it
import Typo from "./typo/Typo";
import Datepicker from "./datepicker/Datepicker";
import ScreenWrapper from "./layoutWrapper/LayoutWrapper";
import Paper from "./paper/Paper";
import SheetView from "./sheet/SheetView";
import Selector from "./selector/Selector";
import Slider from "./slider/Slider";
import TextArea from "./textArea/TextArea";
import Chip from "./chip/Chip";
import Checkbox from "./checkbox/Checkbox";
import Switch from "./switch/Switch";
import Input from "./input/Input";
import Searchbar from "./searchbar/Searchbar";
import { Separator, View } from "tamagui";
import List from "./list/List";
import FallbackMessage from "./fallbackMessage/FallbackMessage";
import ConfirmSheet from "./confirmSheet/ConfirmSheet";

export * from "./selector/Selector";
export * from "./input/Input";
export * from "./checkbox/Checkbox";
export * from "./switch/Switch";
export * from "./searchbar/Searchbar";
export * from "./datepicker/Datepicker";
export * from "./list/List";
export * from "./fallbackMessage/FallbackMessage";
export * from "./confirmSheet/ConfirmSheet";

const UI = {
    Typo: Typo,
    DatePicker: Datepicker,

    Button,

    XStack,
    YStack,
    ZStack,
    Chip,
    Checkbox,
    Switch,

    Card,
    Loader,
    Skeleton,

    Separator,

    Selector,
    TextArea,
    Input,
    Searchbar,
    Slider,
    List,
    FallbackMessage,

    Paper,
    SheetView,
    ConfirmSheet,
    Modal,
    ScrollView,
    View,
    ScreenWrapper,
};

export default UI;
