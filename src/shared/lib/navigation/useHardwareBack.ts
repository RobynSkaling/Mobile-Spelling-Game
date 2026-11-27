import { useEffect, useRef } from 'react';
import { Alert, BackHandler, Platform } from 'react-native';
import { canExitApp } from './back-navigation';

/**
 * Runs `onBack` when the Android hardware back key is pressed, and stops the default (which would
 * close the app, since every screen is reached with `router.replace` and there's no history).
 * The newest listener wins, so the screen on top handles the key. A no-op on iOS and web.
 */
export function useHardwareBack(onBack: () => void, enabled = true): void {
  const handlerRef = useRef(onBack);
  handlerRef.current = onBack;

  useEffect(() => {
    if (!enabled || Platform.OS !== 'android') {
      return undefined;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handlerRef.current();
      return true;
    });
    return () => subscription.remove();
  }, [enabled]);
}

/** Asks before closing the app, so a child doesn't quit by accident. Android only: elsewhere an
 *  app can't close itself, so this does nothing. */
export function confirmExitApp(): void {
  if (!canExitApp(Platform.OS)) {
    return;
  }
  Alert.alert("Leave Mama Bear's Spelling Bee?", undefined, [
    { text: 'Stay', style: 'cancel' },
    { text: 'Leave', style: 'destructive', onPress: () => BackHandler.exitApp() },
  ]);
}
