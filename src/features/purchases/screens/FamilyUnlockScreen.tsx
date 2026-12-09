import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/shared/lib/theme';
import { FAMILY_UNLOCK_INCLUDES } from '@/data/purchases/family-unlock';
import { FamilyScreenFrame } from '@/features/family/components/FamilyScreenFrame';
import { RequireParent } from '@/features/family/components/RequireParent';
import { useUnlocksStore } from '@/stores/unlocks-store';
import { buyFamilyUnlock, refreshPurchaseScreen, restoreFamilyUnlock, usePurchaseStatusStore } from '../data/purchases-runtime';
import { parentMessage, storeName } from '../logic/purchase-logic';

/** The one-time family unlock (Epic 36). Parent area only, behind the PIN: children never see a
 *  price or a purchase prompt. Payment happens on the store's own sheet; the app never sees card
 *  details. */
export function FamilyUnlockScreen() {
  return (
    <RequireParent next="/unlock">
      <FamilyUnlock />
    </RequireParent>
  );
}

function FamilyUnlock() {
  const familyUnlock = useUnlocksStore((state) => state.unlocks.familyUnlock);
  const devLockAgain = useUnlocksStore((state) => state.devLockAgain);
  const unlockFamily = useUnlocksStore((state) => state.unlockFamily);
  const { outcome, busy, price, storeAvailable } = usePurchaseStatusStore();
  const store = storeName(Platform.OS);
  const unlocked = familyUnlock !== null;

  useEffect(() => {
    void refreshPurchaseScreen();
  }, []);

  const message = outcome ? parentMessage(outcome, store, unlocked) : null;

  return (
    <FamilyScreenFrame showBack>
      <Text style={styles.title}>Family unlock</Text>

      <View testID="unlock-status" style={[styles.card, unlocked && styles.cardUnlocked]}>
        <Text style={styles.cardTitle}>
          {unlocked ? '🎉 Unlocked for the whole family' : 'One payment, every child'}
        </Text>
        <Text style={styles.cardBody}>
          {unlocked ? 'Every child on this device can play:' : 'Unlock these for every child on this device:'}
        </Text>
        {FAMILY_UNLOCK_INCLUDES.map((item) => (
          <Text key={item.feature} style={styles.includeLine}>
            {item.emoji} {item.label}
          </Text>
        ))}
        {unlocked ? null : (
          <Text style={styles.freeNote}>Honey Pot Flick, word lists, streaks and stickers stay free.</Text>
        )}
      </View>

      {message ? (
        <Text
          testID="unlock-message"
          style={[styles.message, message.tone === 'good' && styles.messageGood, message.tone === 'problem' && styles.messageProblem]}
        >
          {message.text}
        </Text>
      ) : null}

      {unlocked ? null : (
        <Pressable
          testID="unlock-buy-button"
          accessibilityRole="button"
          accessibilityState={{ disabled: busy || !storeAvailable }}
          disabled={busy || !storeAvailable}
          onPress={() => void buyFamilyUnlock()}
          style={({ pressed }) => [styles.button, styles.buyButton, (busy || !storeAvailable) && styles.buttonInactive, pressed && styles.pressed]}
        >
          {busy ? (
            <ActivityIndicator color={theme.colors.text} />
          ) : (
            <Text style={styles.buttonText}>{price ? `Unlock for ${price}` : 'Unlock'}</Text>
          )}
        </Pressable>
      )}

      <Pressable
        testID="unlock-restore-button"
        accessibilityRole="button"
        accessibilityState={{ disabled: busy || !storeAvailable }}
        disabled={busy || !storeAvailable}
        onPress={() => void restoreFamilyUnlock()}
        style={({ pressed }) => [styles.button, styles.restoreButton, (busy || !storeAvailable) && styles.buttonInactive, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>Restore purchases</Text>
      </Pressable>

      {storeAvailable === false ? (
        <Text testID="unlock-unavailable" style={styles.footnote}>
          Purchases work in the {store} version of the app. Anything already unlocked keeps working.
        </Text>
      ) : null}

      <Text style={styles.footnote}>
        Payment goes through your {store} account. This app never sees or stores your payment details. Unlocks
        work offline.
      </Text>

      {__DEV__ ? (
        // Developer test switch: development builds and Expo Go only (`__DEV__` is false in store
        // builds), so the paid screens can be tried without a real purchase.
        <View testID="unlock-dev-tools" style={styles.devBox}>
          <Text style={styles.devTitle}>Developer testing only</Text>
          <Pressable
            testID="unlock-dev-toggle"
            accessibilityRole="button"
            onPress={() => (unlocked ? devLockAgain() : unlockFamily('dev'))}
            style={({ pressed }) => [styles.devButton, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>{unlocked ? 'Lock again (test)' : 'Unlock without paying (test)'}</Text>
          </Pressable>
        </View>
      ) : null}
    </FamilyScreenFrame>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  card: {
    alignSelf: 'stretch',
    padding: theme.spacing.md,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: theme.colors.text,
    backgroundColor: theme.colors.surface,
    gap: 6,
  },
  cardUnlocked: {
    backgroundColor: theme.colors.gold,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.colors.text,
  },
  cardBody: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  includeLine: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.text,
  },
  freeNote: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.muted,
  },
  message: {
    alignSelf: 'stretch',
    marginTop: theme.spacing.md,
    padding: theme.spacing.sm,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: theme.colors.text,
    backgroundColor: theme.colors.surface,
    fontWeight: '700',
    color: theme.colors.text,
  },
  messageGood: {
    backgroundColor: theme.colors.gold,
  },
  // A soft "rest" tone, not Tomato: that colour means "wrong answer" in the games.
  messageProblem: {
    backgroundColor: theme.colors.rest,
  },
  button: {
    alignSelf: 'stretch',
    minHeight: 52,
    marginTop: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 3,
    borderColor: theme.colors.text,
  },
  buyButton: {
    backgroundColor: theme.colors.success,
  },
  restoreButton: {
    backgroundColor: theme.colors.surface,
  },
  buttonInactive: {
    backgroundColor: theme.colors.inactive,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.text,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  footnote: {
    alignSelf: 'stretch',
    marginTop: theme.spacing.md,
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.muted,
  },
  devBox: {
    alignSelf: 'stretch',
    marginTop: theme.spacing.lg,
    padding: theme.spacing.sm,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.text,
    gap: theme.spacing.xs,
  },
  devTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.text,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  devButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 3,
    borderColor: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
});
