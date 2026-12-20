# Tamagui tokens in this project

We use Tamagui 3 with Config v6 (`createV6Config` from `@tamagui/config/v6-base`). On top of it: our themes (`themes.ts`; surfaces, text and accent are in `src/theme/palette.ts`) and animation presets (`src/theme/animations*.ts`), see `tamagui.config.ts`. Spacing, control heights and font sizes are the v6 defaults (`src/theme/fonts.ts`, `src/theme/sizing.ts`); headings and the text of controls are smaller than in v6, see "Font size". Only the presets `100ms`, `quick`, `quicker` and `quickest` exist; add a new one to both the native and the web file. The Tailwind colors of v6 (`blue-500`) are not included.

To check a value, build the themes and print them:

```bash
npx tsx -e 'import { themes } from "./themes"; console.log(themes.light.surfaceCard, themes.dark.surfaceCard)'
```

## Rules

- **Shorthands only.** The config sets `onlyAllowShorthands: true`: write `p`, `px`, `mt`, `bg`, `rounded`, `items`, `justify`, `self`, `grow`, `z`, `w`, `h`, not `padding`, `borderRadius`, `alignItems` (full list in `@tamagui/shorthands/v6`).
- **No ad-hoc pixel values.** Sizes, spacing and radii come from tokens (`3`, `2-5`) or from UI kit components (`src/shared/components/ui`).
- **Colors with a meaning are theme tokens** with a light and a dark value in `themes.ts` or `src/theme/palette.ts`, never hex values in components.
- Prefer the UI kit (`UI.Paper`, `UI.List`, `UI.Chip`, `UI.Typo.Text`, …): it already picks the right surface and text tokens.

## Themes

There are two themes, `light` and `dark`: v6 grays with our teal accent. Cards, highlights and button fills have their own grays, see "Surfaces". The app follows the system or the setting.

**Use the names below, not the palette steps.** `color-1`…`color-11` exist (11 is the main text), but the same step reads differently in the light and in the dark theme. The other v6 themes (`accent`, `level2`, `red`…) are not included, so the `theme` prop has nothing to switch to: use color tokens.

## Surfaces (backgrounds)

| Token | Use |
| --- | --- |
| `background` | screen |
| `surfaceCard` | cards: `Paper`, `List`, chips |
| `surfacePress` | pressed card or list row, between the card and `surfaceHighlight` |
| `surfaceNested` | block inside a card: forecast item, comment, today row. It is the same color as the screen, so never put it directly on the screen |
| `surfaceField` | input field on a sheet |
| `surfaceHighlight` | selected chip, current forecast hour, empty part of a track, lines between rows. Level and chart colors have too little contrast on it |
| `bottomSheetBg` | sheet body (`SheetView`) |

`surfaceCard`, `surfacePress`, `surfaceField`, `surfaceHighlight`, `control` and `controlPress` are not palette steps: their values are set for each theme in `src/theme/palette.ts`. In the dark theme the v6 steps are too far from the screen color, and cards stood out too much. Don't make the light card darker: `textFaint` on it has a contrast of 4.51:1 (4.5:1 is the minimum for text), and the weakest chart color 3.08:1 (the minimum is 3:1).

A `Paper` with `onPress` also gets `pressable`: it changes the background to `surfacePress` while pressed. Don't use `opacity` for that, it fades the text too.

```tsx
<UI.Paper>                                   {/* surfaceCard */}
    <UI.Paper p="3" bg="surfaceNested">    {/* nested block */}
        ...
    </UI.Paper>
</UI.Paper>
```

Built-in state tokens: `background-hover`, `background-press`, `background-focus`, `border-color` (+ `-hover`/`-press`/`-focus`), `placeholder-color`, `outline-color`.

## Text

| Token | Use |
| --- | --- |
| `color` | main text, the default |
| `textSecondary` | a bit weaker than the main text |
| `textMuted` | captions, units, hints (most used in the app) |
| `textFaint` | weakest readable text, inactive icons, chart axes |

## Controls and accent

| Token | Use |
| --- | --- |
| `control`, `controlPress` | button fill and its pressed state |
| `controlBorder` | outline of buttons, fields, checkboxes; a switch that is off |
| `accent-background` | solid accent background (FAB, primary button in a sheet) |
| `accentPress` | its pressed state |
| `accent-color` | text and icons on `accent-background` only: it is almost white |
| `accentIcon` | accent on a surface: icons, the active tab, a switch that is on, the loader |

An accent button: `<UI.Button bg="accent-background press:accentPress" color="accent-color">`.

## Status colors

`green-1`…`green-12`, `red-1`…`red-12`, `yellow-1`…`yellow-12` (from `@tamagui/colors`, the dark theme gets the `*Dark` scales).

| Token | Use |
| --- | --- |
| `green-10`, `red-10` | status text / icon (success, error, delete) |
| `red-9` + `red-10` press | destructive button |
| `green-2`, `green-3` | light status background |
| `green-11` | text on a light green background |

## Custom meaning tokens

Defined in `themes.ts` with separate light and dark shades (darker on white, lighter on near-black):

| Tokens | Meaning |
| --- | --- |
| `kpQuiet`, `kpUnsettled`, `kpActive`, `kpG1`…`kpG5` | geomagnetic activity levels, green → red → purple; also used as text |
| `kpQuiet`, `kpActive`, `kpG3` | weather factor levels calm / moderate / strong (`FACTOR_LEVEL_COLORS` in `src/shared/components/weatherFactor/levelColors.ts`) |
| `chartPain`, `chartKp`, `chartPressure`, `chartTemperature`, `chartDewPoint`, `chartHumidity`, `chartAqi`, `chartPm25`, `chartPm10`, `chartNitrogenDioxide`, `chartOzone`, `chartSulphurDioxide`, `chartPollen` | chart series; sets drawn together are picked for colorblind separation and 3:1 contrast against the card |
| `shadow-1`…`shadow-7`, `shadow-color` (from v6) | shadows, stronger in dark mode |

SVG/d3 charts can't take token names: they read the raw values through `useChartColors` (`src/features/healthStatistic/components/useChartTheme.ts`).

To add a meaning color: add it to both the light and dark objects in `themes.ts`, check contrast in both modes, and use it by name.

## Size, space, radius

Values in dp, Config v6. Space (`p`, `m`, `gap`, offsets) and size (`w`, `h`) use the same 4 px grid: the number × 4.

| `px` | `0-5` | `1` | `1-5` | `2` | `2-5` | `3` | `3-5` | `4` | `5` | `6` | `8` | `10` | `12` | `14` | `16` | `20` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32 | 40 | 48 | 56 | 64 | 80 |

Not every number exists after `12` (no `13`, `15`, `18`). Space has negative tokens too (`-2`).

### Radius (`rounded`)

| `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | `10` | `11` | `12` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 5 | 7 | 9 | 10 | 16 | 19 | 22 | 26 | 34 | 42 | 50 |

Also `xs` 2, `sm` 4, `md` 6, `lg` 8, `xl` 12, `2xl` 16, `3xl` 24, `4xl` 32, `full`.

### Font size

| | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | `10` | `11` | `12` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Android, iOS | 13 | 14 | 15 | 17 | 19 | 22 | 25 | 30 | 35 | 42 | 50 | 60 |
| Web | 11 | 12 | 13 | 14 | 16 | 18 | 21 | 25 | 30 | 36 | 42 | 50 |

These are the v6 sizes; v6 has a larger scale on phones than on the web. `xs` is 12 on both, so on a phone it is one step below `1`. `2xs` is our own size, equal to `MIN_FONT_SIZE` (11). `FONT_SCALE` in `src/theme/fonts.ts` changes all of them at once, `MIN_FONT_SIZE` (11) is the lower limit. Control heights don't depend on this scale. The body font has weight 400, headings 600–800.

Which size to take:

- `2xs`, `xs`: text of chips and their counters only;
- `1`: captions, hints, details, the "Today" / "Tomorrow" rows;
- `2`: card titles, input text, ordinary text;
- `3`: the main value of a card;
- `4` and up: large figures; the current temperature is `10`.

`UI.Typo.H1`–`H6` use the sizes `8`–`3`, two steps smaller than in Tamagui. Always set `fontSize` on `UI.Typo.Text`: without it the text is 14 and ignores the scale.

## Control sizes (`size`)

Buttons, switches, checkboxes and list items take `xs`, `sm`, `md` (default), `lg`, `xl`: 24, 32, 36, 40 and 48 high. They are set in `src/theme/sizing.ts`; own sizes go there too. Main buttons are `xl`. Anything below 48 needs `hitSlop` when it is an important target. The text of buttons and of checkbox and switch labels is set separately, in `TEXT_SIZES` in the same file: `1`, `2`, `2`, `3`, `4` for `xs`–`xl`. The heights are calculated from the v6 fonts, so changing the text doesn't change them.

A button with `flex` shares the row with others and has narrow side padding, so that a long label fits.

Icons take numbers: `<Plus size={20} />`. A string there means a font size.

## States, animations and media queries

Write them inside the value, after the base value:

```tsx
<UI.View opacity="1 press:0.7" />
<UI.Button bg="red-9 press:red-10" />
<UI.XStack transition="quick" opacity="1 enter:0" y="0 enter:-8px" />
<UI.View p="3 md:5" />
```

Screen sizes: `xxxs`, `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `xxl` and the same with `max-`. The app doesn't use them now.

## Pitfalls

- A wrong name compiles, but the style is lost. Run `npm run check:tamagui` after changing styles.
- Built-in theme names are written with a hyphen (`border-color`), our own ones keep their spelling (`kpQuiet`, `surfaceCard`).
- A prop with the value `undefined` removes the style of the styled component: use a default value or don't pass the prop.
- `ellipsis` does nothing on native: use `numberOfLines={1}`.
- `opacity` on an icon does nothing on Android: use `style={{ opacity }}`.
- `elevation` is not supported: use `boxShadow`.
- Elements are removed after their exit animation ends, and a spring needs about a second to settle: use `exit` with a duration, as in `Modal.tsx`.
