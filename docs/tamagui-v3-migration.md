# Tamagui 2.7.7 → 3 and Config v6 migration plan

Status: stage A (steps 0–7) is done and merged into master. Stage B (steps 8–13) is written on the `feat/tamagui-config-v6` branch and waits for the check on screen. Checked on 2026-12-19 against `tamagui@3.3.3`.

The work has two stages:

- **Stage A: v3 packages and APIs, with the app looking the same** (steps 0–7).
- **Stage B: Config v6, with our accent kept** (steps 8–13). This one changes the look on purpose.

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

v3 no longer applies component themes automatically. These are the colors they gave, the same in both themes. Since step 5 our components set them explicitly:

| Component | `background` | `background-press` | `border-color` |
| --- | --- | --- | --- |
| `Button` | `color4` | `color7` | `color7` |
| `Switch`, `Checkbox`, `Slider` active track | `color3` | `color6` | `color6` |
| `Switch` thumb, `Slider` track and thumb | `color12` | `color9` | `color9` |
| `Input`, `TextArea`, `Card`, `ListItem`, `Progress` | `color2` | `color5` | `color5` |

The component themes themselves were removed in step 7: 10 themes are left out of 200, with the same values.

### 4. Icons

Done:

- The 75 icons are generated into `src/shared/components/icons` and imported from `@shared/components/icons`. ESLint ignores the folder: don't edit the files by hand.
- To add icons: `npx @tamagui/cli@3.3.3 icons add <names> --out src/shared/components/icons`. Check that `index.ts` still exports the old ones.
- **String sizes change meaning.** In v2 `size="$1"` was 20 px (size scale); in v3 `size="1"` is a font size, 11 px in our config. They are replaced with numbers: `$1` → `{20}`, `$1.5` → `{24}`, `$5` → `{52}`.
- Literal icon colors have no `$` any more. Colors that come from constants (`KP_LEVEL_COLORS`, `TREND_VIEW`) are shared with text and change in step 5.
- The shapes come from a newer Lucide version, so some icons look slightly different from the baseline: `Settings`, `Heart`, `Smile`, `Magnet`, `Umbrella`, `Zap`, `Moon`, `Calendar`, `Cloudy` and others. This is not a migration error.

v3 icons don't take their size from the parent component any more: the check mark in `Checkbox` has its own size.

### 5. Styles and components

Done:

- The codemod converted 18 files; a one-off script converted the remaining 712 tokens, including the `UI.*` usages. `npx @tamagui/cli@3.3.3 check --strict` finds no problems.
- **Default v3 components don't fit our config**: their sizes are `xs`–`xl` and they use names that exist only in Config v6. `Button`, `Checkbox`, `Switch`, `Input`, `TextArea`, `Card` and `Selector` are now built from `tamagui/unstyled` with our own styles.
- `src/theme/sizing.ts` describes our control sizes (`2`, `2-5`, `3`, `4`, `5`); the config uses it too. Stage B replaced them with the v6 ones.
- Sizes and colors were measured in a browser for v2 and v3 and match for all these components.

What to remember when writing styles in v3:

- A prop with the value `undefined` removes the style of the styled component. Use a default value or don't pass the prop.
- `ellipsis` does nothing on native: use `numberOfLines={1}`.
- `opacity` on an icon does nothing on Android: use `style={{ opacity }}`.
- `elevation` is not in the types: use `boxShadow`. Shadows on Android may look slightly different.
- On web, plain `Text` no longer gets the body font's weight and line height from the page. Check this if the web version is needed.

### 6. Verification

- No `"$…"` tokens or condition objects left (search the code, don't rely on the codemod report alone).
- `npx tamagui check --strict`, `npx tsc --noEmit`, lint, tests.
- Start with a clean cache (`npx expo start -c`). TypeScript will not catch a wrong token name, so compare every screen with the baseline in both themes.
- Done: the main screens and UI Kit were compared with the baseline in the dark theme, then the app was checked by hand on Android. Found and fixed: the date picker didn't open, the modal closed later than its overlay.

### 7. Cleanup

Done:

- `scripts/check-tamagui-icons.mjs` is replaced with `scripts/check-tamagui.mjs` (`npm run check:tamagui`).
- The `valid-flat-values` ESLint rule was tried and not added: like `tamagui check`, it doesn't see `UI.*` components, and most of our styles are there. The new script checks both.
- `componentThemes` are removed from `themes.ts`.
- `docs/tamagui-tokens.md`, `README.md` and `docs/roadmap.md` describe v3.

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

Decided on 2026-12-19:

1. **Colors**: the v6 grays with our teal accent. The blue accent of v6 was tried and rejected. Kp, chart and status colors are ours.
2. **Spacing and control sizes**: the v6 defaults.
3. **Fonts**: the v6 ones, 15% smaller but not less than 11 px.
4. **No new screenshots**: the app is checked by hand.

### 8–13. What was done

- **Config**: `createV6Config` in `tamagui.config.ts`. `@tamagui/config-v5` is removed. Only the themes we use are included: `light` and `dark`.
- **Colors have names by purpose** (`surfaceCard`, `textMuted`, `controlBorder`…, see `src/theme/palette.ts`) instead of shifted step numbers. The v6 grays are spread differently from our old ones, so step-by-step replacement would lose the difference between muted and main text in the dark theme.
- **Surfaces**: the stock v6 look puts nested blocks on darker grays (`level3`, `level4`). Ours take the screen color: Kp and chart colors have less than 3:1 contrast on those grays. `chartPain` and `chartTemperature` (light) and `kpG4` (dark) were adjusted a little for the same reason.
- **Status colors**: the 12-step red, green and yellow scales from `@tamagui/colors` didn't change, only the names did: `red10` → `red-10`.
- **Spacing**: the names didn't change, only their values did.
- **Width and height** were mapped by value, because the same names would give much smaller blocks: `0-75` → `2`, `3` → `9`, `4` → `11`, `8` → `20`, `20` → `72`.
- **Control sizes** were mapped in order: `2` → `xs`, `2-5` → `sm`, `3` → `md`, `4` → `lg`, `5` → `xl`. Controls without a size became smaller: 44 → 36 px.
- **Fonts**: `src/theme/fonts.ts` scales the v6 fonts. Named line heights (`sm`, `lg`) are not scaled, because control heights are calculated from them.
- Type check, lint, `npm run check:tamagui` and the Android bundle pass. In the tests there are the same 5 time zone failures as before.

Left: check every screen in both themes by hand, and with a large system font on Android.

## Main risks

1. **Wrong values that fail silently**: a missed token compiles but the style is lost. Covered by the search and screenshots in step 6.
2. **Text size changes in stage A** if fonts are taken from v5 instead of the frozen v4 values.
3. **Sheets and animations on Android**: the parts whose API changed most.

4. **Stage B has no automatic check of the result**: the code compiles with either scale, so the screens need a careful review.
5. **Mixed scales**: the same name (`3`, `5`) means different sizes before and after step 11, so finish each scale in one commit.

Rollback: each stage has its own branch; don't merge it. No data or database changes are involved.
