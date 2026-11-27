import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import { router, usePathname } from 'expo-router';
import { theme } from '@/shared/lib/theme';
import { getBackAction } from '@/shared/lib/navigation/back-navigation';
import { useHardwareBack } from '@/shared/lib/navigation/useHardwareBack';

type BackButtonProps = {
  /** Overrides the route's usual back target (e.g. "Cancel" on a confirm step). */
  onPress?: () => void;
  label?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

/**
 * The one way back on every screen except Home (Epic 38). Sits top-left. Goes to the route's back
 * target from `back-navigation.ts` unless `onPress` is given, and the Android hardware back key
 * does exactly the same thing while this button is on screen.
 */
export function BackButton({ onPress, label = '← Back', testID = 'back-button', style, textStyle }: BackButtonProps) {
  const pathname = usePathname();

  const goBack = () => {
    if (onPress) {
      onPress();
      return;
    }
    const action = getBackAction(pathname);
    router.replace(action.kind === 'route' ? action.href : '/home');
  };

  useHardwareBack(goBack);

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label.replace(/^←\s*/, '')}
      hitSlop={6}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}
      onPress={goBack}
    >
      <Text style={[styles.text, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  text: {
    fontWeight: '800',
    color: theme.colors.text,
  },
});
