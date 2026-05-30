# EkoKintsugi Mobile

Expo Router + React Native mobile app for the EkoKintsugi member experience, backed directly by Supabase.

## Repository Layout

- `expo-app/` active Expo app
- `logo/` original logo source asset
- `CHANGES_SUMMARY.md` consolidated implementation summary

## Current App Highlights

- Custom top bar with menu, centered logo, cart, and notifications
- Icon-only animated bottom tab bar
- Logo-based route transition overlay during tab changes
- Real pull-to-refresh with route reload support
- Android back handling with one-step page back and double-back exit on root tabs
- Forest demo recording flow with a repeatable branded loading experience
- Compact shop and catalogue search UI

## Requirements

- Node.js 18+
- npm 9+
- Expo Go on a physical Android or iPhone device for easiest testing

## Setup

1. Install dependencies from the repo root:

```bash
npm install
```

2. Create the Expo env file:

```bash
cp expo-app/.env.example expo-app/.env
```

3. Fill in the environment values:

```env
EXPO_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
EXPO_PUBLIC_GEMINI_API_KEY=""
```

## Run the App

From the repo root:

```bash
npm run start
```

Useful alternatives:

- `npm run start:clear` clears the Expo cache before starting
- `npm run start:tunnel` starts Expo in tunnel mode for Expo Go fallback
- `npm run web` runs the Expo web build
- `npm run typecheck` runs TypeScript validation
- `npm run doctor` runs Expo diagnostics

From inside `expo-app/` you can also run the local Expo scripts directly.

## Open in Expo Go

1. Start the Expo dev server with `npm run start` or `npm run start:tunnel`.
2. Open Expo Go on your phone.
3. Scan the QR code shown in the terminal.
4. If the normal network mode fails, use tunnel mode.

## Build an APK

Use the `expo-app` folder for EAS builds. The Expo app config and EAS build config live there.

1. Move into the app folder:

```powershell
cd "C:\Users\adarsh\Pictures\eko__website_hostinger\eko_app\Ekokintsugi_app\expo-app"
```

2. Install dependencies:

```powershell
npm install
```

3. Log in to Expo:

```powershell
npx eas-cli login
```

4. Make sure `expo-app/.env` exists for local development.

5. Create the same values on EAS for cloud builds. EAS does not automatically read your local `.env` file during remote builds.

Example commands:

```powershell
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://your-project.supabase.co" --environment preview --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-anon-key" --environment preview --visibility sensitive
npx eas-cli env:create --name EXPO_PUBLIC_GEMINI_API_KEY --value "your-gemini-key" --environment preview --visibility sensitive
```

6. Confirm the variables:

```powershell
npx eas-cli env:list --environment preview
```

7. Build the installable Android APK:

```powershell
npx eas-cli build --platform android --profile preview
```

8. When the build finishes, open the Expo build URL and download the generated `.apk`.

Notes:

- `preview` creates an installable Android APK because `expo-app/eas.json` sets `android.buildType` to `apk`.
- `production` is intended for store-style builds and is usually used for `.aab` output.
- If you change env values later, you must rebuild the APK for the installed app to pick them up.

## App Structure

```text
expo-app/app/                  Expo Router entry files
expo-app/src/bootstrap/        providers, app gate, navigation shell
expo-app/src/core/             theme, constants, env, shared types
expo-app/src/features/         screen and domain features
expo-app/src/services/         Supabase-backed service layer
expo-app/src/shared/           reusable UI, hooks, context, helpers
expo-app/assets/               bundled app and product assets
```

## Notes

- Product imagery for the current demo catalog is bundled into the Expo app where needed.
- Remote product image URLs from Supabase remain supported.
- The app no longer depends on the old local Express checkout server.
- Environment files are gitignored; only `.env.example` files are committed.
- Installed EAS builds use EAS environment variables, not your local `.env` file.

## Ready for GitHub Push

Before pushing, make sure:

1. `npm run typecheck` passes
2. `expo-app/.env` is not committed
3. You have reviewed `git status`
4. You have updated `CHANGES_SUMMARY.md` for the latest app edits

Then push with your normal Git flow:

```bash
git add .
git commit -m "Update app UX and navigation polish"
git push origin <branch-name>
```
