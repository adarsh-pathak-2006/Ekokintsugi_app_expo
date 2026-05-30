# EkoKintsugi App Changes Summary

This document summarizes the app-side changes currently present in this workspace.

## Scope

The active mobile app lives in `expo-app/`.

Most implementation changes were made in:

- `expo-app/src/bootstrap/`
- `expo-app/src/features/`
- `expo-app/src/shared/`
- `expo-app/assets/`

## Navigation and App Shell

### Bottom Navigation

- Kept the tab bar icon-only for a lighter mobile footprint.
- Refined tab pill sizing, padding, and translucency for a cleaner glass-style bottom nav.
- Preserved the custom animated route transition overlay with the EkoKintsugi logo during tab changes.

Affected files:

- `expo-app/src/bootstrap/navigation/route-config.ts`
- `expo-app/src/bootstrap/navigation/AppTabsLayout.tsx`

### Top Bar Redesign

- Rebuilt the header to show only:
  - three-line menu button
  - centered app logo
  - cart button
  - notification button
- Removed the old text-heavy logo/title/subtitle treatment.
- Replaced the center branding block with the actual logo image.
- Rebalanced spacing so the four header elements sit more evenly.
- Updated the top bar to the same dark green visual family used by the home hero card.

Affected files:

- `expo-app/src/bootstrap/navigation/AppTabsLayout.tsx`
- `expo-app/assets/brand/logo_eko.png`

## Android Back Behavior

- Added proper Android hardware back behavior for detail and nested screens.
- Pressing the Android back button now goes back exactly one page when history is available.
- Added route fallback behavior for hidden or detail screens when Android stack history is missing.
- Added double-back-to-exit behavior on root tab screens.
- Replaced the modal-style exit confirmation with a lighter Android toast prompt.

Affected files:

- `expo-app/src/bootstrap/navigation/route-config.ts`
- `expo-app/src/bootstrap/navigation/useAndroidBackNavigation.ts`

## Pull-To-Refresh System

- Added a shared pull-to-refresh system to the reusable `Screen` component.
- Pulling down from the top now performs a real route refresh instead of just showing a spinner.
- Wired refresh to route-level remount behavior through the `_refresh` param and shared refresh signal.
- Made the refresh hooks safe during boot/setup screens that render outside the provider tree.

Affected files:

- `expo-app/src/shared/context/RefreshContext.tsx`
- `expo-app/src/shared/hooks/useRefreshSignal.ts`
- `expo-app/src/shared/ui/primitives.tsx`
- `expo-app/src/bootstrap/providers/AppProviders.tsx`

## Shop and Catalogue Search UX

- Reduced the visual bulk of the search bars on:
  - shop page
  - catalogue index page
  - individual catalogue page
- Tightened width, padding, border radius, and filter toggle sizing for a more compact feel.

Affected files:

- `expo-app/src/features/catalog/screens/ShopScreen.tsx`
- `expo-app/src/features/catalog/screens/CataloguesScreen.tsx`
- `expo-app/src/features/catalog/screens/CategoryCatalogScreen.tsx`

## Forest Demo Media Flow

### Forest Entry Flow

- Kept the forest dashboard QR demo entry and demo recording navigation in place.

Affected file:

- `expo-app/src/features/impact/screens/ForestScreen.tsx`

### Demo Tree Recording Page

- Added a dedicated demo page for QR-triggered tree media.
- Kept the page stable by using a dummy looping media preview instead of native video playback.
- Removed overlapping text from the video frame itself so the media stays visually clear.
- Moved explanatory copy below the media region.
- Added a repeatable pre-video loading experience that appears every time the page opens and after pull-to-refresh.
- Extended the pre-video loading duration to 5 seconds.
- Reworked the loader into a more immersive full-stage experience with animated sustainability quotes.
- Replaced the original loading bar with a pulsing visual cue and stepping indicators.
- Reduced the loading stage height so it stays clear of the bottom tab bar.

Affected files:

- `expo-app/src/features/impact/screens/TreeVideoDemoScreen.tsx`
- `expo-app/app/(app)/tree-video.tsx`

## Price Visibility Changes

- Removed visible product prices from the app UI.
- Prices are no longer shown in:
  - catalog product cards
  - product details
  - cart item summaries
  - cart subtotal area

Affected files:

- `expo-app/src/features/catalog/components/catalog-cards.tsx`
- `expo-app/src/features/catalog/screens/ProductDetailsScreen.tsx`
- `expo-app/src/features/cart/screens/CartScreen.tsx`

## Home and Impact Presentation

### Home Screen

- Replaced the broken image in the first feature card with a working remote image.

Affected file:

- `expo-app/src/features/home/screens/HomeScreen.tsx`

### Impact Screen

- Improved the dark green hero card layout.
- Refined the metric card layout and spacing inside the hero area.
- Added shared demo forest fallback data when live tree records are unavailable.

Affected file:

- `expo-app/src/features/impact/screens/ImpactScreen.tsx`

## Forest Dashboard

- Aligned the forest metric cards horizontally below the hero section.
- Added shared dummy tree fallback data for all accounts.
- Added a demo QR section and a CTA to open the demo tree media screen.

Affected file:

- `expo-app/src/features/impact/screens/ForestScreen.tsx`

## Wallet Layout Improvements

- Improved the main dark wallet hero layout.
- Refined wrapping and spacing for the balance block and wallet action buttons.
- Prevented text overflow inside wallet-related cards and activity rows.

Affected file:

- `expo-app/src/features/rewards/screens/WalletScreen.tsx`

## Logo and Asset Structure

- Located the original logo in `logo/logo_eko.png`.
- Moved the app logo into the Expo app under `expo-app/assets/brand/logo_eko.png`.
- Reused that asset in the app header and tab transition overlay.

## Data Reload Wiring

The shared refresh signal is used by these data-driven screens so they reload their content on pull-to-refresh:

- `expo-app/src/features/home/screens/HomeScreen.tsx`
- `expo-app/src/features/catalog/screens/ShopScreen.tsx`
- `expo-app/src/features/catalog/screens/CataloguesScreen.tsx`
- `expo-app/src/features/catalog/screens/CategoryCatalogScreen.tsx`
- `expo-app/src/features/catalog/screens/ProductDetailsScreen.tsx`
- `expo-app/src/features/orders/screens/OrdersScreen.tsx`
- `expo-app/src/features/rewards/screens/WalletScreen.tsx`
- `expo-app/src/features/impact/screens/ImpactScreen.tsx`
- `expo-app/src/features/impact/screens/ForestScreen.tsx`
- `expo-app/src/features/impact/screens/TreeVideoDemoScreen.tsx`

## Verification

The codebase was verified with:

```powershell
npm run typecheck
```

TypeScript typecheck passed after the latest changes.

## Documentation and Build Guidance Additions

- Updated the root `README.md` with clearer APK build instructions for this repo.
- Added explicit guidance that EAS builds should be run from `expo-app/`.
- Documented the Expo Go flow more clearly for local testing.
- Added EAS environment variable setup instructions for installed cloud builds.
- Documented that local `expo-app/.env` values are not automatically available in remote EAS builds.
- Added the exact `eas env:create`, `eas env:list`, and `eas build` workflow to the docs.
- Updated `expo-app/README.md` with app-level EAS build instructions for the `preview` APK profile.
- Added `expo-app/eas.json` so the Expo app has local EAS profile configuration for:
  - `preview` APK builds
  - `production` Android release builds

Affected files:

- `README.md`
- `expo-app/README.md`
- `expo-app/eas.json`
