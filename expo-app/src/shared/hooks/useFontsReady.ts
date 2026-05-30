import { useFonts } from "expo-font";
import { NotoSerif_500Medium, NotoSerif_600SemiBold, NotoSerif_700Bold } from "@expo-google-fonts/noto-serif";
import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans";
import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk";

export function useFontsReady() {
  return useFonts({
    Fraunces_500Medium: NotoSerif_500Medium,
    Fraunces_600SemiBold: NotoSerif_600SemiBold,
    Fraunces_700Bold: NotoSerif_700Bold,
    Manrope_400Regular: PlusJakartaSans_400Regular,
    Manrope_500Medium: PlusJakartaSans_500Medium,
    Manrope_600SemiBold: PlusJakartaSans_600SemiBold,
    Manrope_700Bold: PlusJakartaSans_700Bold,
    Manrope_800ExtraBold: PlusJakartaSans_800ExtraBold,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });
}
