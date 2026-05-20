# EkoKintsugi App Changes Summary

This document summarizes the changes made to the Expo app in this workspace.

## Scope

The active app lives in `expo-app/`.

Most changes were made inside:

- `expo-app/src/bootstrap/`
- `expo-app/src/features/`
- `expo-app/src/shared/`
- `expo-app/assets/`

## Navigation Changes

### Bottom Navbar

- Updated the tab icons to more appropriate icons for each page.
- Removed tab text labels and kept an icon-only navbar.
- Reduced the visual bulk of the navbar.
- Made the navbar more transparent so the glassmorphism effect is more visible.
- Narrowed the tab pills and reduced vertical padding for a subtler look.

Affected files:

- `expo-app/src/bootstrap/navigation/route-config.ts`
- `expo-app/src/bootstrap/navigation/AppTabsLayout.tsx`

### Top Bar

- Reworked the top bar layout to only show:
  - menu button
  - centered brand logo
  - cart button
  - notification button
- Removed the old dummy logo/title treatment.
- Moved the real logo asset into a cleaner app asset location.
- Updated the centered logo area to use the real brand logo.

Affected files:

- `expo-app/src/bootstrap/navigation/AppTabsLayout.tsx`
- `expo-app/assets/brand/logo_eko.png`

## Android Back Behavior

- Added proper Android hardware back behavior so users go to the previous screen when navigation history exists.
- Preserved the exit confirmation behavior only for root-level screens when there is no page to go back to.

Affected file:

- `expo-app/src/bootstrap/navigation/useAndroidBackNavigation.ts`

## Pull-To-Refresh System

- Added a shared pull-to-refresh system to the common `Screen` component.
- When the user pulls down from the top of a scrollable page, a reload animation appears and the page refreshes.
- Added a shared refresh signal hook so data-driven screens actually re-run their loaders on refresh.

Affected files:

- `expo-app/src/shared/ui/primitives.tsx`
- `expo-app/src/shared/hooks/useRefreshSignal.ts`

## Price Visibility Changes

- Initially hid visible product prices using a blur effect wherever they were displayed in the app UI.
- Finalized the requirement by removing visible product prices completely from the app UI.
- Prices are no longer shown in:
  - catalog product cards
  - product details
  - cart item summaries
  - cart subtotal area

Affected files:

- `expo-app/src/features/catalog/components/catalog-cards.tsx`
- `expo-app/src/features/catalog/screens/ProductDetailsScreen.tsx`
- `expo-app/src/features/cart/screens/CartScreen.tsx`

## Home Page Changes

- Replaced the broken image in the first card of the "What the app does now" section with a working web image.

Affected file:

- `expo-app/src/features/home/screens/HomeScreen.tsx`

## Impact Page Changes

- Improved the dark green hero card layout.
- Changed the metric cards inside it to sit horizontally and use width more cleanly.
- Refined the text sizing and spacing inside those metric cards.
- Added shared fallback demo forest data to the impact page.
- Configured the impact page so demo tree content appears when live tree data is not yet available.
- Preserved the behavior where real database content replaces the demo content once available.

Affected file:

- `expo-app/src/features/impact/screens/ImpactScreen.tsx`

## Forest Page Changes

- Aligned the three metric cards below the forest hero image horizontally.
- Added shared dummy tree data fallback for all accounts.
- Added a demo QR section visible across accounts.
- Added a button below the QR area to open the demo tree media screen.
- Kept the demo content clearly framed as placeholder functionality for future real integration.

Affected file:

- `expo-app/src/features/impact/screens/ForestScreen.tsx`

## Demo Tree Media Flow

- Added a dedicated demo page for QR-triggered tree media.
- Built the page to match the app's existing visual language.
- Reworked the implementation to avoid runtime issues from native video playback.
- Current version uses a stable dummy media presentation instead of live native video playback.

Affected files:

- `expo-app/src/features/impact/screens/TreeVideoDemoScreen.tsx`
- `expo-app/app/(app)/tree-video.tsx`
- `expo-app/src/bootstrap/navigation/AppTabsLayout.tsx`

## Wallet Page Changes

- Improved the layout of the main dark green wallet box.
- Refined spacing and wrapping for the balance block and action buttons.
- Prevented text inside wallet cards and related sub-sections from overflowing card boundaries.

Affected file:

- `expo-app/src/features/rewards/screens/WalletScreen.tsx`

## Logo and Asset Structure

- Found the logo originally in `logo/logo_eko.png`.
- Moved it into the Expo app under `expo-app/assets/brand/logo_eko.png`.
- Updated the app header to use that asset directly.

## Data Reload Wiring

The shared refresh signal was connected to these data-driven screens so they reload their content on pull-to-refresh:

- `expo-app/src/features/home/screens/HomeScreen.tsx`
- `expo-app/src/features/catalog/screens/ShopScreen.tsx`
- `expo-app/src/features/catalog/screens/CataloguesScreen.tsx`
- `expo-app/src/features/catalog/screens/CategoryCatalogScreen.tsx`
- `expo-app/src/features/catalog/screens/ProductDetailsScreen.tsx`
- `expo-app/src/features/orders/screens/OrdersScreen.tsx`
- `expo-app/src/features/rewards/screens/WalletScreen.tsx`
- `expo-app/src/features/impact/screens/ImpactScreen.tsx`
- `expo-app/src/features/impact/screens/ForestScreen.tsx`

## Verification

The codebase was verified with:

```powershell
npm run typecheck
```

TypeScript typecheck passed after the final changes.
