import React, { useEffect, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/shared/lib/theme';
import { Icon, IconName } from '@/shared/ui/Icon';
import { IconButton } from '@/shared/ui/HoneyPop';
import { PARENT_GATE_DESTINATIONS } from '@/stores/family-logic';
import { GROWN_UP_TILES, GrownUpTile, shouldCloseDrawer, shouldOpenDrawer } from '../logic/home-display';

const TILE_ICON: Record<GrownUpTile['id'], IconName> = {
  progress: 'chart',
  lists: 'book',
  children: 'people',
  unlock: 'star',
};

const SLIDE_MS = 220;
const useNativeDriver = Platform.OS !== 'web';

/** The bright green "Grown-ups" tab fixed to the bottom of Home. Tap or swipe up to open the drawer. */
export function GrownUpsTab({ onOpen, bottomInset, hidden }: { onOpen: () => void; bottomInset: number; hidden: boolean }) {
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  const responder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderRelease: (_e, g) => {
        if (shouldOpenDrawer(-g.dy, -g.vy * 1000)) openRef.current();
      },
    }),
  ).current;

  return (
    <View style={styles.tabWrap} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'} {...responder.panHandlers}>
      <Pressable
        testID="grownups-tab"
        accessibilityRole="button"
        accessibilityLabel="Grown-ups. Opens the grown-up options."
        onPress={onOpen}
        style={({ pressed }) => [styles.tab, { paddingBottom: 14 + bottomInset }, pressed && styles.tabPressed]}
      >
        <View style={styles.tabHandle} />
        <View style={styles.tabRow}>
          <Icon name="lock" size={16} color={theme.neutral.white} />
          <Text style={styles.tabText}>Grown-ups</Text>
          <Icon name="chevron-up" size={14} color={theme.neutral.white} strokeWidth={2.6} />
        </View>
      </Pressable>
    </View>
  );
}

type DrawerProps = {
  visible: boolean;
  onClose: () => void;
  onNavigate: (route: GrownUpTile['route']) => void;
  /** Android only: closing the app lives in here, out of a child's way (Epic 38). */
  onExit?: () => void;
  reduceMotion: boolean;
  bottomInset: number;
};

/**
 * The grown-ups sheet: Progress, Word lists, Children and Family unlock. Slides up over a dimmed
 * Home; drag or fling it down, tap the dimmed area or the close button to put it away.
 */
export function GrownUpsDrawer({ visible, onClose, onNavigate, onExit, reduceMotion, bottomInset }: DrawerProps) {
  const [mounted, setMounted] = useState(visible);
  const [sheetHeight, setSheetHeight] = useState(0); // 0 until measured: the sheet stays hidden till then
  const slide = useRef(new Animated.Value(1)).current; // 0 open, 1 closed
  const drag = useRef(new Animated.Value(0)).current;
  const heightRef = useRef(sheetHeight);
  heightRef.current = sheetHeight;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    // Opening starts from rest; closing keeps any drag offset so a swipe-down carries on down
    // from where the finger let go instead of jumping back up first.
    if (visible) {
      setMounted(true);
      drag.setValue(0);
    }
    const finish = () => {
      if (!visible) {
        setMounted(false);
        drag.setValue(0);
      }
    };
    if (reduceMotion) {
      slide.setValue(visible ? 0 : 1);
      finish();
      return;
    }
    Animated.timing(slide, { toValue: visible ? 0 : 1, duration: SLIDE_MS, useNativeDriver }).start(({ finished }) => {
      if (finished) finish();
    });
  }, [visible, reduceMotion, slide, drag]);

  const responder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_e, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_e, g) => {
        if (shouldCloseDrawer(g.dy, g.vy * 1000, heightRef.current)) {
          closeRef.current();
        } else {
          Animated.spring(drag, { toValue: 0, useNativeDriver }).start();
        }
      },
      onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver }).start(),
    }),
  ).current;

  if (!mounted) return null;

  const translateY = Animated.add(Animated.multiply(slide, (sheetHeight || 1000) + 40), drag);
  const backdropOpacity = slide.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] });

  return (
    <View style={StyleSheet.absoluteFill} testID="grownups-drawer">
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: backdropOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Close grown-up options" onPress={onClose} />
      </Animated.View>
      <Animated.View
        style={[styles.sheetWrap, { transform: [{ translateY }], opacity: sheetHeight ? 1 : 0 }]}
        onLayout={(e) => setSheetHeight(e.nativeEvent.layout.height)}
        accessibilityViewIsModal
        {...responder.panHandlers}
      >
        <LinearGradient colors={theme.wash.grownUpsSheet as [string, string, string]} style={[styles.sheet, { paddingBottom: theme.spacing.lg + bottomInset }]}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text accessibilityRole="header" style={styles.title}>
                For grown-ups
              </Text>
              <View style={styles.pinRow}>
                <Icon name="lock" size={14} color={theme.neutral.slate} />
                <Text style={styles.pinText}>Locked ones ask for the PIN</Text>
              </View>
            </View>
            <IconButton testID="grownups-close" accessibilityLabel="Close" onPress={onClose}>
              <Icon name="close" size={18} color={theme.neutral.slate} strokeWidth={2.6} />
            </IconButton>
          </View>

          <View style={styles.grid}>
            {GROWN_UP_TILES.map((tile) => {
              const swatch = theme.palette[tile.colour];
              const gated = (PARENT_GATE_DESTINATIONS as readonly string[]).includes(tile.route);
              return (
                <Pressable
                  key={tile.id}
                  testID={tile.testID}
                  accessibilityRole="button"
                  accessibilityLabel={`${tile.title}. ${tile.subtitle}${gated ? '. Asks for the grown-up PIN.' : ''}`}
                  onPress={() => onNavigate(tile.route)}
                  style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
                >
                  <View style={styles.tileTop}>
                    <View style={[styles.tileIcon, { backgroundColor: swatch.light }]}>
                      <Icon name={TILE_ICON[tile.id]} size={22} color={swatch.ink} strokeWidth={2.2} />
                    </View>
                    {gated ? <Icon name="lock" size={14} color={theme.neutral.slate} /> : null}
                  </View>
                  <Text style={styles.tileTitle}>{tile.title}</Text>
                  <Text style={styles.tileSub}>{tile.subtitle}</Text>
                </Pressable>
              );
            })}
          </View>

          {onExit ? (
            <Pressable
              testID="exit-button"
              accessibilityRole="button"
              accessibilityLabel="Exit the app"
              onPress={onExit}
              style={({ pressed }) => [styles.exit, pressed && styles.pressed]}
            >
              <Icon name="exit" size={18} color={theme.neutral.slate} />
              <Text style={styles.exitText}>Exit the app</Text>
            </Pressable>
          ) : null}
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabWrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  tab: {
    backgroundColor: theme.palette.leaf.base,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    borderTopWidth: 4,
    borderTopColor: theme.palette.leaf.edge,
    alignItems: 'center',
    paddingTop: 8,
    minHeight: 64,
  },
  tabPressed: { backgroundColor: theme.palette.leaf.edge },
  tabHandle: { width: 40, height: 5, borderRadius: 3, backgroundColor: theme.palette.leaf.soft, marginBottom: 8 },
  tabRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tabText: { fontFamily: theme.fonts.bodyHeavy, fontSize: 16, color: theme.neutral.white },
  backdrop: { backgroundColor: theme.neutral.ink },
  sheetWrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheet: {
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: theme.neutral.line, marginBottom: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: theme.spacing.md },
  headerText: { flex: 1 },
  title: { fontFamily: theme.fonts.heading, fontSize: 24, color: theme.neutral.ink },
  pinRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  pinText: { fontFamily: theme.fonts.body, fontSize: 13, color: theme.neutral.slate, flexShrink: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 104,
    backgroundColor: theme.neutral.white,
    borderRadius: theme.radius.lg,
    padding: 14,
    shadowColor: theme.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  tileIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { fontFamily: theme.fonts.heading, fontSize: 17, color: theme.neutral.ink },
  tileSub: { fontFamily: theme.fonts.body, fontSize: 12, color: theme.neutral.slate, marginTop: 2 },
  exit: {
    marginTop: theme.spacing.md,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.neutral.white,
  },
  exitText: { fontFamily: theme.fonts.body, fontSize: 15, color: theme.neutral.slate },
  pressed: { opacity: 0.8 },
});
