# EkoKintsugi Expo App

Expo Router + React Native app backed directly by Supabase.

## Run

From this folder:

```powershell
npm install
npm run start
```

Useful commands:

```powershell
npm run start:clear
npm run start:tunnel
npm run web
npm run typecheck
npm run doctor
```

## Environment

Create `expo-app/.env` with:

```env
EXPO_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
EXPO_PUBLIC_GEMINI_API_KEY=""
```

## Structure

```text
app/                  Expo Router route entry files
src/bootstrap/        app gate, providers, navigation shell
src/core/             env, theme, constants, shared types
src/features/         screen-level feature domains
src/services/         Supabase-backed services and integrations
src/shared/           reusable UI, hooks, context, helpers
assets/               bundled logo and product imagery
```

## Included UX Behavior

- Simplified dark top bar with menu, logo, cart, and notifications
- Animated icon-only bottom tab bar
- Real pull-to-refresh route reloads
- Android hardware back support with double-back exit on root tabs
- Forest demo media screen with recurring branded loading state

## Verification

Run:

```powershell
npm run typecheck
```

## Notes

- Cart persistence remains user-scoped via `AsyncStorage`.
- The tree demo page currently uses stable dummy media rather than native video playback.
- Business logic stays Supabase-backed; this repo does not require a local Express API.
