# EkoKintsugi Mobile

This repository now runs as an Expo + React Native app backed directly by Supabase.

## What Changed

- The old local Node.js checkout server has been removed.
- Checkout, orders, trees, ESG records, and carbon ledger writes now happen through Supabase from the Expo app.
- The old Capacitor / Android Studio workflow has been removed from the project run path.

## App Location

The active app lives in `expo-app/`.

## Run

1. Install workspace dependencies from the repo root:

```bash
npm install
```

2. Create the Expo env file:

```bash
cp expo-app/.env.example expo-app/.env
```

3. Fill in:

```env
EXPO_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
EXPO_PUBLIC_GEMINI_API_KEY=""
```

4. Start Expo:

```bash
npm run dev
```

## Scripts

- `npm run dev` starts Expo
- `npm run start` starts Expo
- `npm run web` starts Expo web
- `npm run typecheck` runs the Expo app TypeScript check

## Notes

- Product images used by the current catalog filenames are bundled into the Expo app.
- If your Supabase table uses remote image URLs, those continue to work.
- There is no local Express API dependency anymore.
