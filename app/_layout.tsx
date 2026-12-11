import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { startAppData } from '@/stores/per-child-data';
import { speechService } from '@/shared/lib/speech';
import { startPurchases } from '@/features/purchases';

export default function RootLayout() {
  // Honey Pop fonts (Epic 41), bundled with the app so they work offline.
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  useEffect(() => {
    startAppData();
    startPurchases();
    speechService.init();
  }, []);

  // Wait a beat for the fonts so text doesn't jump; if they fail, carry on with the system font.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
