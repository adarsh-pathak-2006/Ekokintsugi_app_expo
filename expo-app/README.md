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

## Build APK with EAS

Run these commands from inside `expo-app/`.

1. Install dependencies:

```powershell
npm install
```

2. Log in to Expo:

```powershell
npx eas-cli login
```

3. Create EAS environment variables for the `preview` environment.
These must match the values in your local `.env` if you want the installed APK to behave the same way.

```powershell
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://your-project.supabase.co" --environment preview --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-anon-key" --environment preview --visibility sensitive
npx eas-cli env:create --name EXPO_PUBLIC_GEMINI_API_KEY --value "your-gemini-key" --environment preview --visibility sensitive
```

4. Verify the variables:

```powershell
npx eas-cli env:list --environment preview
```

5. Build the APK:

```powershell
npx eas-cli build --platform android --profile preview
```

6. Download the APK from the Expo build URL shown after the build starts or completes.

Important:

- `preview` is configured in `eas.json` to produce an installable APK.
- Local `.env` files are used for local development, but remote EAS builds require EAS-hosted environment variables.
- If the APK shows "Supabase not configured", the EAS environment variables were not set correctly for the build environment you used.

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
- Cloud EAS builds do not automatically use your local `.env` file.
