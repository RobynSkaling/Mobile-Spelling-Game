import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { theme } from '@/shared/lib/theme';
import { Character } from '@/shared/ui/Character';
import { confirmExitApp, useHardwareBack } from '@/shared/lib/navigation/useHardwareBack';
import { canAddChild, getLaunchRoute, hasParentPin, MAX_CHILDREN, suggestAvatar } from '@/stores/family-logic';
import { useFamilyStore } from '@/stores/family-store';
import { AVATARS, ChildAvatar } from '../components/ChildAvatar';
import { ChildForm } from '../components/ChildForm';
import { FamilyScreenFrame } from '../components/FamilyScreenFrame';
import { PinPad } from '../components/PinPad';

type Step = 'create-pin' | 'confirm-pin' | 'add-child' | 'family' | 'add-another';

const STEP_LABELS: Record<Step, string> = {
  'create-pin': 'Step 1 of 2 · Grown-up PIN',
  'confirm-pin': 'Step 1 of 2 · Grown-up PIN',
  'add-child': 'Step 2 of 2 · Add your child',
  family: 'All set · Your family',
  'add-another': 'Your family · Add another child',
};

/**
 * First launch (Epic 30): the parent sets a 4-digit PIN (entered twice), then adds the first child.
 * Epic 39: after that, a "Your family" step lets the parent add brothers and sisters (up to
 * MAX_CHILDREN) before "Done, let's play!". If the app was closed after the PIN step, setup resumes
 * at "add child" rather than asking for a new PIN.
 */
export function ParentSetupScreen() {
  // Pick the starting step (PIN or "add child") only once the saved family has loaded.
  const isHydrated = useFamilyStore((state) => state.isHydrated);
  if (!isHydrated) {
    return <View style={styles.loading} />;
  }
  return <ParentSetup />;
}

function ParentSetup() {
  const parent = useFamilyStore((state) => state.parent);
  const children = useFamilyStore((state) => state.children);
  const setParentPin = useFamilyStore((state) => state.setParentPin);
  const addChild = useFamilyStore((state) => state.addChild);

  const [step, setStep] = useState<Step>(hasParentPin(parent) ? 'add-child' : 'create-pin');
  const [firstPin, setFirstPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  // Whether this setup began with no children. Only then does a newly added child keep us here for
  // "Your family"; a family that already had children landed here by mistake and goes Home.
  const startedEmpty = useRef(children.length === 0).current;

  // Nowhere to go back to on first launch: Android's back key asks before closing (Epic 38),
  // except where there's an earlier step: "Enter the PIN again" goes back to the first PIN entry,
  // and "Add another child" goes back to "Your family".
  useHardwareBack(() => {
    if (step === 'confirm-pin') {
      setFirstPin('');
      setStep('create-pin');
      return;
    }
    if (step === 'add-another') {
      setStep('family');
      return;
    }
    confirmExitApp();
  });

  // Setup is only for a family with no children yet; anyone else lands here by mistake. Once the
  // first child is saved during this setup, the family steps take over instead (checked against how
  // setup started, so it doesn't depend on the store update and step change landing together).
  if (children.length > 0 && !startedEmpty) {
    return <Redirect href="/home" />;
  }

  const roomForMore = canAddChild({ children });

  return (
    <FamilyScreenFrame>
      <Character characterId="mama-bear" size="medium" style={styles.character} />
      <Text style={styles.heading}>Welcome to Mama Bear's Spelling Bee!</Text>
      <Text style={styles.stepLabel}>{STEP_LABELS[step]}</Text>

      <View style={styles.card}>
        {step === 'create-pin' ? (
          <PinPad
            testID="setup-create-pin"
            title="Create a parent PIN"
            subtitle="4 numbers only you know. It keeps the grown-up area and purchases safe from little fingers."
            error={pinError}
            onComplete={(pin) => {
              setFirstPin(pin);
              setPinError(null);
              setStep('confirm-pin');
            }}
          />
        ) : step === 'confirm-pin' ? (
          <PinPad
            testID="setup-confirm-pin"
            title="Enter the PIN again"
            subtitle="Just to make sure."
            onComplete={(pin) => {
              if (pin !== firstPin) {
                setPinError("Those PINs didn't match. Let's try again.");
                setStep('create-pin');
                return;
              }
              setParentPin(pin);
              setStep('add-child');
            }}
          />
        ) : step === 'family' ? (
          <View testID="setup-family-step">
            <Text style={styles.cardTitle}>Your family</Text>
            <View style={styles.familyList}>
              {children.map((child) => (
                <View key={child.id} testID="setup-family-child" style={styles.familyRow}>
                  <ChildAvatar emoji={child.avatar} size={44} />
                  <Text style={styles.familyName} numberOfLines={1}>
                    {child.name}
                  </Text>
                </View>
              ))}
            </View>

            {roomForMore ? (
              <Pressable
                testID="setup-add-another"
                accessibilityRole="button"
                onPress={() => setStep('add-another')}
                style={({ pressed }) => [styles.button, styles.addButton, pressed && styles.pressed]}
              >
                <Text style={styles.addText}>＋ Add another child</Text>
              </Pressable>
            ) : (
              <Text testID="setup-family-full" style={styles.note}>
                That's the most children a family can have ({MAX_CHILDREN}).
              </Text>
            )}

            <Pressable
              testID="setup-done"
              accessibilityRole="button"
              // Same routing as launch: one child goes straight Home, two or more pick a player first.
              onPress={() => router.replace(getLaunchRoute({ children }))}
              style={({ pressed }) => [styles.button, styles.doneButton, pressed && styles.pressed]}
            >
              <Text style={styles.doneText}>Done, let's play!</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={styles.cardTitle}>{step === 'add-another' ? 'Add another child' : "Who's going to play?"}</Text>
            <ChildForm
              // A fresh, empty form for each child.
              key={step + '-' + children.length}
              // Each brother or sister starts with an avatar nobody has yet.
              initial={{ avatar: suggestAvatar(children, AVATARS.map((option) => option.emoji)) }}
              submitLabel="Add child"
              onCancel={step === 'add-another' ? () => setStep('family') : undefined}
              onSubmit={(input) => {
                const { error } = addChild(input);
                if (!error) {
                  setStep('family');
                }
                return error;
              }}
            />
          </>
        )}
      </View>
    </FamilyScreenFrame>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  character: {
    marginBottom: theme.spacing.sm,
  },
  heading: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.text,
    textAlign: 'center',
  },
  stepLabel: {
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.md,
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.text,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    alignSelf: 'stretch',
    padding: theme.spacing.md,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#111111',
    backgroundColor: theme.colors.surface,
  },
  familyList: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  familyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: theme.colors.text,
    backgroundColor: theme.colors.background,
  },
  familyName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.text,
  },
  button: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: theme.colors.text,
  },
  addButton: {
    backgroundColor: theme.colors.gold,
  },
  addText: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.text,
  },
  doneButton: {
    backgroundColor: theme.colors.success,
  },
  doneText: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.surface,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  note: {
    marginTop: theme.spacing.md,
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.muted,
    textAlign: 'center',
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.colors.text,
    textAlign: 'center',
  },
});
