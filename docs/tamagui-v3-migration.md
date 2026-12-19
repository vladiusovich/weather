# Tamagui 2.7.7 → 3 and Config v6 migration plan

Status: in progress on the `feat/tamagui-v3` branch. Steps 0–4 are done, step 5 is next; the app doesn't build until step 5 is finished. Checked on 2026-12-19 against `tamagui@3.3.3`.

The work has two stages:

- **Stage A: v3 packages and APIs, with the app looking the same** (steps 0–7).
- **Stage B: Config v6, with our own colors kept** (steps 8–13). This one changes the look on purpose.

Stage B starts only after stage A is verified and merged. Otherwise any visual difference could come from either the new API or the new design values, and we couldn't tell which. Tailwind authoring and new component skins are out of scope.

Sources: [upgrade guide](https://www.tamagui.dev/docs/guides/how-to-upgrade), [Lucide icons](https://www.tamagui.dev/styled-ui/lucide-icons), [Config v6](https://www.tamagui.dev/docs/core/config-v6), [theme builder](https://www.tamagui.dev/docs/guides/theme-builder), `npx @tamagui/cli@3.3.3 migrate --from v2`, the `tamagui-upgrade-v3` skill in `.claude/skills`.

## What we know

| Topic | Finding |
| --- | --- |
| Icons | Not a blocker. v3 drops `@tamagui/lucide-icons-2`; the CLI generates icons into the project. All 75 icons we use were generated in a trial run. |
| Platform | v3 needs React 19, React Native 0.81+ and TypeScript 5+. We have 19.3, 0.88 and 6.0. |
| Config | We use `@tamagui/config/v4`, which v3 no longer preserves: the guide maps it to v6. Config v5 has the same space, size, radius and zIndex values as v4, but different font sizes, line heights, weights, media queries and settings, and no animations. |
| Themes | `@tamagui/theme-builder` is removed. `@tamagui/config-v5/builder` exports the same functions: our `themes.ts` gave identical output (200 themes, 4594 values, 0 differences). It has no kebab-case names, so we add them ourselves (step 3). |
| Syntax | 803 `$token` strings in 126 files. The codemod found only 72 places in 39 files: it doesn't recognise components used through our `UI.*` object. Its "fully migrated" message covers only the files it recognised. |

## Stage A: v3, same look

Work on a separate branch. Each step is its own commit, but the app will not build between steps 2 and 5.

### 0. Baseline

- Done with a reduced set: every screen in the dark theme, UI Kit and the screens without weather data in the light theme. Not captured: weather screens in the light theme, and open sheets, the modal, the selector and the date picker. Check those by hand in step 6.
- The images and the capture script are local, in `.expo/tamagui-baseline` (git-ignored).
- `npx tsc --noEmit` passes and lint has 0 errors. `npm test` has 5 failures in `datetime.helper.test.ts`, unrelated to Tamagui: the tests expect UTC+4 and fail in other time zones. Fix them first or record them as known.

### 1. Freeze the design values (still on v2)

- Done: fonts are in `src/theme/fonts.ts`, the four animation presets we use are in `src/theme/animations.native.ts` (native) and `src/theme/animations.ts` (web), `styleCompat` and `defaultPosition` are set in `tamagui.config.ts`.
- `media` was not copied: the app doesn't use media queries.
- The resulting fonts, tokens, themes, settings and presets were compared with the v4 config: no differences.

### 2. Packages

Done:

- `tamagui` and all `@tamagui/*` packages are on 3.3.3; `@tamagui/config-v5` is added.
- Removed: `@tamagui/lucide-icons-2`, `@tamagui/theme-builder`, `@tamagui/native` and `expo-linear-gradient`, with the gradient setup import in `app/_layout.tsx`.
- **Keep `@tamagui/portal` as a direct dependency** even though the code doesn't import it: without it npm installs several copies, which breaks sheets.
- In v3 npm also duplicates `dismissable`, `floating`, `select` and others. `tamagui check` doesn't report it. After every Tamagui update run `npm ls @tamagui/portal @tamagui/dismissable`; if a package is listed in more than one folder, run `npm dedupe`.

### 3. Config and themes

Done:

- `tamagui.config.ts` is based on `@tamagui/config/v5`, with our fonts, animations, themes, `styleCompat: "legacy"` and `defaultPosition: "relative"` on top. Both settings still work in v3; they affect only web, as in v2.
- `themes.ts` imports the builder from `@tamagui/config-v5/builder` and **adds kebab-case names** (`border-color`, `background-press` and so on) next to the camelCase ones. v3 components and style strings use the kebab-case names, but the builder doesn't create them, and v3 doesn't convert the spelling: without them the style is lost without an error.
- Compared with the v2 config: the fonts, shorthands and all 200 themes have the same values. Tokens too, except that the `true` key is gone, so `"$true"` must be replaced. The media queries differ, but the app doesn't use them.

Left for steps 5 and 6: v3 no longer applies component themes automatically. These are the colors they gave, the same in both themes. Where a component relied on them, set the color explicitly:

| Component | `background` | `background-press` | `border-color` |
| --- | --- | --- | --- |
| `Button` | `color4` | `color7` | `color7` |
| `Switch`, `Checkbox`, `Slider` active track | `color3` | `color6` | `color6` |
| `Switch` thumb, `Slider` track and thumb | `color12` | `color9` | `color9` |
| `Input`, `TextArea`, `Card`, `ListItem`, `Progress` | `color2` | `color5` | `color5` |

When nothing uses the component themes any more, remove `componentThemes` from `themes.ts`.

### 4. Icons

Done:

- The 75 icons are generated into `src/shared/components/icons` and imported from `@shared/components/icons`. ESLint ignores the folder: don't edit the files by hand.
- To add icons: `npx @tamagui/cli@3.3.3 icons add <names> --out src/shared/components/icons`. Check that `index.ts` still exports the old ones.
- **String sizes change meaning.** In v2 `size="$1"` was 20 px (size scale); in v3 `size="1"` is a font size, 11 px in our config. They are replaced with numbers: `$1` → `{20}`, `$1.5` → `{24}`, `$5` → `{52}`.
- Literal icon colors have no `$` any more. Colors that come from constants (`KP_LEVEL_COLORS`, `TREND_VIEW`) are shared with text and change in step 5.
- The shapes come from a newer Lucide version, so some icons look slightly different from the baseline: `Settings`, `Heart`, `Smile`, `Magnet`, `Umbrella`, `Zap`, `Moon`, `Calendar`, `Cloudy` and others. This is not a migration error.

Left for step 5: v3 icons don't take their size from the parent component any more. The check mark in `Checkbox` was 14 px and would become 24: set its size explicitly.

### 5. Styles and components

Order: `src/shared/components/ui` first, then other shared components, then features and `app`.

1. Run `npx @tamagui/codemod-flat-values --source-semantics v2-pixels --report <file> ./src ./app`, read the report, then repeat with `--write`.
2. Convert the `UI.*` usages with a small one-off script and review the diff. Rules:
   - `"$3"` → `"3"`, `"$color10"` → `"color10"`;
   - fractions use a hyphen: `"$2.5"` → `"2-5"`;
   - built-in theme names become kebab-case: `"$borderColor"` → `"border-color"`;
   - our own names keep their spelling: `"$kpQuiet"` → `"kpQuiet"`, `"$bottomSheetBg"` → `"bottomSheetBg"`.
3. Fix by hand:

| Where | What |
| --- | --- |
| `KP_LEVEL_COLORS` and other token constants | Change the constant together with its users |
| `ConfirmSheet`, `StatTile`, `NoteActionsSheet`, `SymptomActionsSheet`, `DiaryFilterSheet`, `HistoryItem`, `FactorCard` | `pressStyle` → `press:` values |
| `DiaryNoticeBanner`, `Modal`, `SheetView`, `Selector` | `enterStyle` / `exitStyle` → `enter:` / `exit:`; check both animations |
| `SheetView`, `Selector` | `Sheet.Frame` → `Sheet.Container` + `Sheet.Background`; remove the empty `backgroundBlendMode`; keep the bottom inset |
| `Modal`, `Switch` | New `transition` format |
| `Button` | Replace `"$true"`; rewrite the size lookup |
| `Slider` | `ThemeableStack` → `YStack` with explicit styles; rewrite the size lookup |
| `SheetView`, `SymptomsManagerForm` | `getTokenValue("$5", …)` → names without `$` |
| `uikit` screens | `$` in `SizeTokens` / `ColorTokens` lists |

Leave `useTheme().x.val` in charts and navigation as it is.

### 6. Verification

- No `"$…"` tokens or condition objects left (search the code, don't rely on the codemod report alone).
- `npx tamagui check --strict`, `npx tsc --noEmit`, lint, tests.
- Start with a clean cache (`npx expo start -c`). TypeScript will not catch a wrong token name, so compare every screen with the baseline in both themes.
- On Android, check by hand: sheets (drag, keyboard, bottom inset), selector, modal, slider, switch, inputs, skeleton gradient, icon sizes, safe area.

### 7. Cleanup

- Delete `scripts/check-tamagui-icons.mjs` and the `check:tamagui-icons` script.
- Add the `valid-flat-values` rule from `@tamagui/eslint-plugin`.
- Update `docs/tamagui-tokens.md`, `README.md` and `docs/roadmap.md`.

## Stage B: Config v6

Work on a second branch, created after stage A is merged.

### What changes

| Values | v4/v5 now → v6 |
| --- | --- |
| Space | Tailwind's 4 px grid. `1`: 2 → 4, `2`: 7 → 8, `3`: 13 → 12, `4`: 18 → 16, `5`: 24 → 20, `6`: 32 → 24, `10`: 60 → 40 |
| Size | The same 4 px grid. `1`: 20 → 4, `3`: 36 → 12, `5`: 52 → 20 |
| Control size | `xs`–`xl` instead of numbers. Default controls are smaller: our `$5` button is 52 px high, v6 `xl` is about 48 and `md` about 36 |
| Radius | No change for the numeric names |
| Body font | Sizes `1`–`6` don't change; `7`: 20 → 21, `10`: 46 → 36, `12`: 62 → 50. Weight 300 → 400, tighter line heights |
| Heading font | Smaller and bolder: `6` is 25 → 18 px, weight 300 → 700 |
| Theme colors | `color1`–`color12` become `color-1`–`color-11`. `background02`–`background08` don't exist |
| Theme structure | No `componentThemes` or `childrenThemes`; themes are described as a tree with `level2`–`level4` surfaces |
| zIndex | No tokens; we don't use any |

### Decisions

Proposed defaults, to be confirmed before step 8:

1. **Colors: keep ours** (gray surfaces, teal accent, Kp and chart colors). They were tuned for contrast in both themes. The alternative is the stock v6 palette with a blue accent.
2. **Spacing: map by value, not by name**, so the layout moves by 2 px at most in nearly all places.
3. **Control sizes: define our own `sizing`** so that the main buttons stay about 52 px high. Stock v6 sizes are too small for comfortable touch.
4. **Fonts: take v6 as is.** This is the most visible change: text becomes bolder and more compact.

### 8. New baseline

Take the screenshots again after stage A is merged.

### 9. Themes

- Rewrite `themes.ts` with `createThemes` from `@tamagui/themes/builder`; build the config with `createV6Config` from `@tamagui/config/v6-base`.
- Turn our 12-step gray and accent palettes into 11 steps by merging steps 6 and 7. The other steps keep their exact color, only the number changes.
- Define the tree: `light`, `dark`, `accent`, and `success`, `warning`, `error` instead of `childrenThemes`.
- Keep `kp*`, `chart*`, `bottomSheetBg` and the shadows as our own theme keys with the same values.
- Keep the 12-step red, green and yellow scales from `@tamagui/colors`, so `red10` and similar don't change color.
- Compare the old and new values with a script, not by eye.
- Remove `@tamagui/config-v5`.

### 10. Color names in code

| Now | v6 |
| --- | --- |
| `color1`–`color6` | `color-1`–`color-6` |
| `color7` | `color-6` |
| `color8`–`color12` | `color-7`–`color-11` (`color10`, used 52 times, becomes `color-9`) |
| `accent1`–`accent12` | Same shift, under the names chosen in step 9 |
| `background02`–`background08` | `level2`–`level4` surfaces, or our own keys where the light theme needs an exact color |

- Make all replacements in one pass: `color8` → `color-7` and `color7` → `color-6` must not be applied one after another.
- Update `useTheme()` as well: `useChartTheme`, `SunArc`, `HourlyChart`, `TabButton`, `AppTabs`, `Stack`, `useHeaderOptions`. A missing key returns `undefined` there without an error.

### 11. Spacing, sizes and controls

Space (`gap`, padding, margin):

| Now | px | v6 | px |
| --- | --- | --- | --- |
| `0-5` | 1 | `px` | 1 |
| `1` | 2 | `0-5` | 2 |
| `1-5` | 4 | `1` | 4 |
| `2` | 7 | `2` | 8 |
| `2-5` | 10 | `2-5` | 10 |
| `3` | 13 | `3` | 12 |
| `3-5` | 16 | `4` | 16 |
| `4` | 18 | `4` | 16 |
| `5` | 24 | `6` | 24 |
| `6` | 32 | `8` | 32 |
| `10` | 60 | `14` or `16` | 56 or 64 |

- Width and height use the size scale, so they need their own mapping: `0-75` → `2`, `3` → `9`, `8` → `20`, `20` → `72`.
- `rounded` and `fontSize` use other scales: don't apply the space mapping to them.
- Review border widths and offsets (`t`, `l`) by hand.
- Replace numeric `size` on Button, Switch, Checkbox, Input and Slider with `xs`–`xl`. Rewrite the size lookups in `Button` and `Slider`, and `getTokenValue` in `SheetView` and `SymptomsManagerForm`.

### 12. Fonts

- Switch to the v6 fonts and remove the frozen v4 ones.
- Check large numbers (`fontSize` `10` and `12`), headings, and long Russian labels in buttons, chips and cards: bolder text is wider.
- `Typo.H6` is the most used heading (46 places): check it first.

### 13. Verification

- Type check, lint, tests, `npx tamagui check --strict`.
- Search for leftovers: `color12`, `color10`, `accent7`, `background0`, numeric `size`.
- Compare every screen in both themes with the step 8 baseline. Differences are expected here: each one must be explained by the tables above.
- Check text contrast, chart and Kp colors, touch targets of at least 48 px, and large system font size on Android.
- Update `docs/tamagui-tokens.md` with the new scale and color names.

## Main risks

1. **Wrong values that fail silently**: a missed token compiles but the style is lost. Covered by the search and screenshots in step 6.
2. **Text size changes in stage A** if fonts are taken from v5 instead of the frozen v4 values.
3. **Sheets and animations on Android**: the parts whose API changed most.

4. **Stage B has no automatic check of the result**: the code compiles with either scale, so the screenshots need a careful review.
5. **Mixed scales**: the same name (`3`, `5`) means different sizes before and after step 11, so finish each scale in one commit.

Rollback: each stage has its own branch; don't merge it. No data or database changes are involved.
