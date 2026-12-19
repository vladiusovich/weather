# Tamagui tokens in this project

The config is `@tamagui/config/v4` (`defaultConfig`) with our own themes (`themes.ts`), fonts (`src/theme/fonts.ts`) and animation presets (`src/theme/animations*.ts`), see `tamagui.config.ts`. Only the presets `100ms`, `quick`, `quicker` and `quickest` exist; add a new one to both the native and the web file. Everything below is what this config actually produces, not generic Tamagui defaults: there are no `$background2`, `$blue*` or `white2` tokens here.

To check a value, build the themes and print them:

```bash
npx tsx -e 'import { themes } from "./themes"; console.log(themes.light.background04, themes.dark.background04)'
```

## Rules

- **Shorthands only.** The v4 config sets `onlyAllowShorthands: true`: write `p`, `px`, `mt`, `bg`, `rounded`, `items`, `justify`, `self`, `grow`, `z`, not `padding`, `borderRadius`, `alignItems` (full list in `@tamagui/config` v4 `shorthands`).
- **No ad-hoc pixel values.** Sizes, spacing and radii come from tokens (`$3`, `$true`) or from UI kit components (`src/shared/components/ui`).
- **Colors with a meaning are theme tokens** with a light and a dark value in `themes.ts`, never hex values in components.
- Prefer the UI kit (`UI.Paper`, `UI.List`, `UI.Chip`, `UI.Typo.Text`, …): it already picks the right surface and text tokens.

## Themes

| Theme | How to use | What it is |
| --- | --- | --- |
| `light`, `dark` | root, follows the system | gray palette, hue 220 |
| `accent` | `theme="accent"` or `$accent1`…`$accent12` | the brand teal |
| `warning`, `error`, `success` | `theme="error"` etc. | children themes from `@tamagui/colors` yellow / red / green |

## Surfaces (backgrounds)

The layers are custom tokens, set by hand in `themes.ts` (`lightSurfaces` and the dark `extra`). In light mode they **don't** get darker with depth: the screen is a soft gray, cards are white, nested blocks are gray again.

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `$background` | screen | soft gray | near-black (palette 1) |
| `$background0` | lighter than the screen (not used yet) | lighter gray | palette 2 |
| `$background04` | cards: `Paper`, `List`, chips, `Counter` | **white** | palette 4 |
| `$background02` | block inside a card: list item, comment, symptom card, skeleton | gray | palette 3 |
| `$background06` | selected / nested blocks inside sheets | darker gray | palette 5 |
| `$background08` | highlight: today row, current forecast hour, active chip | darkest gray | palette 6 |
| `$bottomSheetBg` | sheet body (`SheetView`) | white | palette 3 |

```tsx
<UI.Paper>                                   {/* $background04 */}
    <UI.Paper p="$3" bg="$background02">     {/* nested block */}
        ...
    </UI.Paper>
</UI.Paper>
```

State tokens come from the theme builder: `$backgroundHover`, `$backgroundPress`, `$backgroundFocus`, `$borderColor` (+ `Hover`/`Press`/`Focus`), `$placeholderColor`, `$outlineColor`.

## Text and the 12-step palette

`$color1`…`$color12` are **palette steps, not text levels**. The meaning of the steps (comment in `themes.ts`):

| Steps | Meaning |
| --- | --- |
| 1–2 | app background |
| 3–5 | surfaces, hover, press |
| 6–8 | borders |
| 9–10 | solid elements |
| 11 | secondary text |
| 12 | primary text |

So `$color2` is almost the background color, never use it for text.

| Token | Use |
| --- | --- |
| `$color` (= `$color12`) | primary text, the default |
| `$color11` | secondary text with good contrast |
| `$color10` | muted text: captions, units, hints (most used in the app) |
| `$color9` | weakest readable text, inactive icons |
| `$color08` … `$color0` | the same text color with transparency |

The same 12-step logic applies to `$accent1`…`$accent12` and the status colors.

## Accent (brand)

The accent palette is inverted compared to the gray one: `$accent1` is the darkest teal, `$accent12` is white.

| Token | Use |
| --- | --- |
| `$accent1` | solid accent background (FAB, primary button in a sheet) |
| `$accent2` | its press state |
| `$accent12` | text and icons on `$accent1` |
| `$accent7` | accent on a surface: icons, tab labels, active `Switch` |
| `theme="accent"` | whole component in accent colors (`<UI.Button theme="accent">`) |

In light mode the middle steps are darker than in dark mode, so `$accent7` keeps enough contrast on white.

## Status colors

`$green1`…`$green12`, `$red1`…`$red12`, `$yellow1`…`$yellow12` (from `@tamagui/colors`, the dark theme gets the `*Dark` scales). There is no blue, gray or other named scale.

| Token | Use |
| --- | --- |
| `$green10`, `$red10` | status text / icon (success, error, delete) |
| `$red9` + `$red10` press | destructive button |
| `$green2`, `$green3` | light status background |
| `$green11` | text on a light green background |

## Custom meaning tokens

Defined in `themes.ts` with separate light and dark shades (darker on white, lighter on near-black):

| Tokens | Meaning |
| --- | --- |
| `$kpQuiet`, `$kpUnsettled`, `$kpActive`, `$kpG1`…`$kpG5` | geomagnetic activity levels, green → red → purple; also used as text |
| `$kpQuiet`, `$kpActive`, `$kpG3` | weather factor levels calm / moderate / strong (`FACTOR_LEVEL_COLORS` in `src/shared/components/weatherFactor/levelColors.ts`) |
| `$chartPain`, `$chartKp`, `$chartPressure`, `$chartTemperature`, `$chartDewPoint`, `$chartHumidity`, `$chartAqi`, `$chartPm25`, `$chartPm10`, `$chartNitrogenDioxide`, `$chartOzone`, `$chartSulphurDioxide`, `$chartPollen` | chart series; sets drawn together are picked for colorblind separation and 3:1 contrast against the card |
| `$shadow1`…`$shadow6`, `$shadowColor` | shadows, stronger in dark mode |

SVG/d3 charts can't take `$tokens`: they read the raw values through `useChartColors` (`src/features/healthStatistic/components/useChartTheme.ts`).

To add a meaning color: add it to both the light and dark objects in `themes.ts`, check contrast in both modes, and use it as a `$token`.

## Size, space, radius

Values in dp, from `@tamagui/config/v4`.

### Space (`p`, `m`, `gap`, `x`/`y` offsets)

| `$0.25` | `$0.5` | `$1` | `$1.5` | `$2` | `$2.5` | `$3` | `$3.5` | `$4` = `$true` | `$4.5` | `$5` | `$6` | `$7` | `$8` | `$10` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | 1 | 2 | 4 | 7 | 10 | 13 | 16 | 18 | 21 | 24 | 32 | 39 | 46 | 60 |

Up to `$20` = 186; negative tokens exist too (`-$2`).

### Size (`width`, `height`, component `size`)

| `$0.25` | `$0.5` | `$0.75` | `$1` | `$1.5` | `$2` | `$2.5` | `$3` | `$3.5` | `$4` = `$true` | `$4.5` | `$5` | `$6` | `$8` | `$10` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 4 | 8 | 20 | 24 | 28 | 32 | 36 | 40 | 44 | 48 | 52 | 64 | 84 | 104 |

Up to `$20` = 284.

### Radius (`rounded`)

| `$1` | `$2` | `$3` | `$4` = `$true` | `$5` | `$6` | `$7` | `$8` | `$9` | `$10` | `$11` | `$12` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 5 | 7 | 9 | 10 | 16 | 19 | 22 | 26 | 34 | 42 | 50 |

### z-index (`z`)

`$1` = 100 … `$5` = 500.

## Media queries

Min-width keys `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` and max-width keys `max2xs`, `maxXs`, `maxSm`, `maxMd`, `maxLg`, `maxXl`, `max2Xl`:

```tsx
<UI.View p="$3" $md={{ p: "$5" }} />
```
