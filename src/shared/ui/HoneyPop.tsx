import React from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme, PaletteName } from '@/shared/lib/theme';

/** Honey Pop building blocks (Epic 41): screen wash, press-edge buttons, cards and chips. */

type Ombre = { colors: readonly string[]; locations?: readonly number[] };

/** A screen's faded colour background: a two- or three-stop wash from top to bottom. */
export function ScreenWash({ colors, style, children }: { colors: readonly string[]; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  return (
    <LinearGradient colors={colors as [string, string, ...string[]]} style={[styles.fill, style]}>
      {children}
    </LinearGradient>
  );
}

type EdgeButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  /** A palette colour, or an ombre (whose edge is `edgeColor`). */
  color?: PaletteName;
  ombre?: Ombre;
  /** Face colour override (e.g. white cards); the edge then defaults to the theme line colour. */
  faceColor?: string;
  edgeColor?: string;
  edge?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

/**
 * A pressable with the chunky darker edge under it. Pressing sinks the face onto the edge, so the
 * press reads without any animation (and so respects reduce motion for free).
 */
export function EdgeButton({
  color = 'honey',
  ombre,
  faceColor,
  edgeColor,
  edge = theme.pressEdge.lg,
  radius = theme.radius.xl,
  style,
  faceStyle,
  children,
  ...rest
}: EdgeButtonProps) {
  const swatch = theme.palette[color];
  const face = faceColor ?? swatch.base;
  const under = edgeColor ?? (faceColor ? theme.neutral.line : swatch.edge);
  return (
    <Pressable accessibilityRole="button" {...rest} style={[{ borderRadius: radius, backgroundColor: under, paddingBottom: edge }, style]}>
      {({ pressed }) => {
        const shift = { transform: [{ translateY: pressed ? edge - 1 : 0 }], borderRadius: radius };
        return ombre ? (
          <LinearGradient
            colors={ombre.colors as [string, string, ...string[]]}
            locations={ombre.locations as [number, number, ...number[]] | undefined}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.face, shift, faceStyle]}
          >
            {children}
          </LinearGradient>
        ) : (
          <View style={[styles.face, { backgroundColor: face }, shift, faceStyle]}>{children}</View>
        );
      }}
    </Pressable>
  );
}

/** A round white icon button (44pt: the small-icon minimum), e.g. "?" and close. */
export function IconButton({
  children,
  style,
  size = 44,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & { children: React.ReactNode; style?: StyleProp<ViewStyle>; size?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      {...rest}
      style={({ pressed }) => [styles.iconButton, { width: size, height: size, borderRadius: size / 2 }, pressed && styles.pressed, style]}
    >
      {children}
    </Pressable>
  );
}

/** A white rounded card with a soft shadow. */
export function Card({ children, style, testID }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; testID?: string }) {
  return (
    <View testID={testID} style={[styles.card, style]}>
      {children}
    </View>
  );
}

export type SwitchOption<T extends string> = { id: T; label: string; colour: PaletteName; testID?: string };

/**
 * The coloured segmented switch (the challenge picker). Each option has its own palette colour: a
 * dot and coloured text when off, a filled pill with its edge when on.
 */
export function ColourSwitch<T extends string>({ options, value, onChange }: { options: SwitchOption<T>[]; value: T; onChange: (id: T) => void }) {
  return (
    <View style={styles.switchTrack} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.id === value;
        const swatch = theme.palette[option.colour];
        // Honey is too light for white text; everything else takes white when filled.
        const onFill = option.colour === 'honey' ? theme.neutral.ink : theme.neutral.white;
        const offText = option.colour === 'honey' ? swatch.ink : swatch.edge;
        return (
          <Pressable
            key={option.id}
            testID={option.testID}
            accessibilityRole="radio"
            aria-checked={selected}
            accessibilityLabel={option.label}
            hitSlop={{ top: 4, bottom: 4 }}
            onPress={() => onChange(option.id)}
            style={[styles.switchOption, selected && { backgroundColor: swatch.base, borderBottomColor: swatch.edge, borderBottomWidth: 3 }]}
          >
            <View style={[styles.dot, { backgroundColor: selected ? onFill : swatch.base }]} />
            <Text style={[styles.switchText, { color: selected ? onFill : offText }]} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A small rounded label, e.g. the streak chip. */
export function Chip({ children, style, testID, accessibilityLabel }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; testID?: string; accessibilityLabel?: string }) {
  return (
    <View testID={testID} accessible={!!accessibilityLabel} accessibilityLabel={accessibilityLabel} style={[styles.chip, style]}>
      {children}
    </View>
  );
}

/** Uppercase section label ("CHOOSE A GAME"). */
export function SectionLabel({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[styles.sectionLabel, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pressed: { opacity: 0.8 },
  iconButton: { backgroundColor: theme.neutral.white, alignItems: 'center', justifyContent: 'center' },
  card: {
    backgroundColor: theme.neutral.white,
    borderRadius: theme.radius.lg,
    padding: 14,
    shadowColor: theme.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  switchTrack: {
    flexDirection: 'row',
    backgroundColor: theme.neutral.white,
    borderRadius: theme.radius.pill,
    padding: 4,
    gap: 2,
  },
  switchOption: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 2,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  switchText: { fontFamily: theme.fonts.bodyHeavy, fontSize: 14, flexShrink: 1 },
  face: { overflow: 'hidden' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: theme.neutral.white,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  sectionLabel: {
    fontFamily: theme.fonts.bodyHeavy,
    fontSize: 13,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: theme.neutral.slate,
  },
});
