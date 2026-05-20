# EkoKintsugi Expo App

Expo + React Native app backed directly by Supabase.

## Run

```powershell
npm install
npm run start:clear
```

From the repo root you can also use:

```powershell
npm run dev
npm run start:clear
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
app/                     Expo Router entry files only
src/app/                 boot, providers, navigation
src/core/                env, theme, constants, shared types
src/features/            screen-level product domains
src/services/            Supabase-backed services and external integrations
src/shared/              reusable UI, hooks, formatting helpers
assets/                  bundled product imagery
```

## Notes

- Business flows are unchanged; the refactor is structural.
- Android hardware back now exits gracefully from root tabs.
- Cart persistence remains user-scoped via `AsyncStorage`.
