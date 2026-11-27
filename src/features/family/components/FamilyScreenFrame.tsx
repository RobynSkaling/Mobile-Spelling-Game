import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@/shared/lib/theme';
import { BackButton } from '@/shared/ui/BackButton';

type FamilyScreenFrameProps = {
  /** Show the shared Back button, going to the route's usual back target (Epic 38). Leave off for
   *  first-launch setup, where there's nowhere to go back to. */
  showBack?: boolean;
  /** Overrides where Back goes (e.g. "Cancel" on a confirm step). Implies `showBack`. */
  onBack?: () => void;
  backLabel?: string;
  children: React.ReactNode;
};

/** Shared chrome for the family screens: app background, safe-area padding, an optional Back pill,
 *  and a scrolling, width-capped content column so forms work at 320pt wide and on tablets. */
export function FamilyScreenFrame({ showBack = false, onBack, backLabel, children }: FamilyScreenFrameProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + theme.spacing.md, paddingBottom: insets.bottom + theme.spacing.xl },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.column}>
        {showBack || onBack ? <BackButton onPress={onBack} label={backLabel} style={styles.backButton} /> : null}
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  column: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.md,
  },
});
