# Safe area & bottom insets

## Why this exists

Since Expo SDK 54 / React Native 0.81, Android runs **edge-to-edge** (always on, see
`edgeToEdgeEnabled=true` in `android/gradle.properties`). The app window extends under the
status bar and the system navigation bar (◀ ● ■ / gesture bar). The OS no longer reserves that
space; the app must do it via `react-native-safe-area-context` insets.

The app also has a **floating custom tab bar** (`AppTabs`) that is absolutely positioned on top of
tab screens, so tab screens must reserve space for it as well.

Top inset is handled by the native stack header. **Bottom** space is handled by the pieces below.

## How it works

```
AppTabs (custom tab bar)
  └─ onLayout → BottomTabBarHeightCallbackContext(height + bottom offset)
                      │
                      ▼
          BottomTabBarHeightContext  (undefined outside tabs)
                      │
                      ▼
useScreenBottomInset()  ── inside tabs:  tabBarHeight + gap
                        └─ outside tabs: insets.bottom (system nav bar)
                      │
                      ▼
ScreenWrapper  ── View:       paddingBottom
               └─ ScrollView: contentContainerStyle.paddingBottom
```

| Piece | File | Responsibility |
|---|---|---|
| `AppTabs` | `src/shared/route/tabs/appTabs/AppTabs.tsx` | Reports the real height of the floating tab bar (custom tab bars must do it themselves; the default `BottomTabBar` does it internally). |
| `useScreenBottomInset` | `src/shared/components/ui/layoutWrapper/LayoutWrapper.tsx` | Single source of truth for "how much bottom space does this screen need". |
| `ScreenWrapper` | same file | Applies that space automatically to every screen. |
| `SheetView` | `src/shared/components/ui/sheet/SheetView.tsx` | Adds `insets.bottom` to the sheet frame so actions (e.g. "Apply") stay above the nav bar. |

For scroll screens the padding goes into `contentContainerStyle`, not the container: content
scrolls *behind* the translucent nav bar / tab bar, but the last item is still reachable.

## Rules for new code

| Case | What to do |
|---|---|
| New screen | Wrap it in `UI.ScreenWrapper` (pass `Component={ScrollView}` for scrollable screens). Nothing else needed. |
| Own `ScrollView` / `FlatList` nested inside the wrapper | `<UI.ScreenWrapper bottomInset={false}>` + `contentContainerStyle={{ paddingBottom: useScreenBottomInset() }}` on the list (see `features/diary/Diary.tsx`). |
| Absolutely positioned element at the bottom (FAB, toast) | `bottom = (useContext(BottomTabBarHeightContext) ?? insets.bottom) + gap`. |
| Modal / bottom sheet | Use `SheetView` — it already handles the inset. |
| Changing tab bar size/offset | Nothing — the height is measured in `onLayout`, screens adapt automatically. If you change its bottom offset, keep it included in the reported height. |

## Don'ts

- Don't hardcode nav bar / tab bar heights.
- Don't use `insets.bottom` alone on tab screens — it ignores the floating tab bar.
- Don't wrap a screen in `SafeAreaView` with the `bottom` edge **and** `ScreenWrapper` — the inset will be applied twice.
