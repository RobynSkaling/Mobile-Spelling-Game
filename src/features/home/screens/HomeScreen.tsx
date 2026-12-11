import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, useWindowDimensions } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@/shared/lib/theme';
import { useActiveChild, useFamilyStore } from '@/stores/family-store';
import { ChildAvatar } from '@/features/family/components/ChildAvatar';
import { useWordListStore } from '@/stores/word-list-store';
import { useGameModeStore } from '@/stores/game-mode-store';
import { useGameSelectionStore } from '@/stores/game-selection-store';
import { useDailyRewardsStore } from '@/stores/daily-rewards-store';
import { GAME_MODES, GAME_MODE_CONFIG } from '@/features/play/logic/game-modes';
import { GAME_CONFIG, GameId } from '@/features/play/logic/games';
import { useUnlocksStore } from '@/stores/unlocks-store';
import { effectiveGame, isFeatureUnlocked, playableGames } from '@/stores/unlocks-logic';
import { Character } from '@/shared/ui/Character';
import { Icon } from '@/shared/ui/Icon';
import { ColourSwitch, EdgeButton, IconButton, ScreenWash, SectionLabel } from '@/shared/ui/HoneyPop';
import {
  BeeLineArt,
  ComingSoonArt,
  Flame,
  GradCap,
  HoneycombBackdrop,
  HoneyPotFlickArt,
  PlayTriangle,
  Sparkle,
  StickerStar,
} from '@/shared/ui/HoneyPopArt';
import { useReduceMotion } from '@/shared/lib/accessibility';
import { canExitApp } from '@/shared/lib/navigation/back-navigation';
import { confirmExitApp, useHardwareBack } from '@/shared/lib/navigation/useHardwareBack';
import { StickerAlbumScreen } from '@/features/rewards';
import { useStreakStatus } from '@/features/rewards/hooks/useStreakStatus';
import {
  GAME_CARD_BLURB,
  MODE_COLOUR,
  carouselOverflows,
  getGreeting,
  getHomeStreakChip,
  getHomeStreakLabel,
  getStickerBadge,
} from '../logic/home-display';
import { GrownUpsDrawer, GrownUpsTab } from '../components/GrownUpsDrawer';

const CARD_WIDTH = 150;
const CARD_GAP = 12;
const SIDE = 20;
const MAX_WIDTH = 480;

const GAME_ART: Record<GameId, { Art: () => React.JSX.Element; wash: string }> = {
  'honey-pot-flick': { Art: HoneyPotFlickArt, wash: theme.palette.honey.light },
  'bee-line': { Art: BeeLineArt, wash: theme.palette.leaf.light },
};

export function HomeScreen() {
  const [albumOpen, setAlbumOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [carouselWidth, setCarouselWidth] = useState(0);
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const activeChild = useActiveChild();
  const familyHydrated = useFamilyStore((state) => state.isHydrated);
  const lockParentArea = useFamilyStore((state) => state.lockParentArea);
  const selectedList = useWordListStore((state) => state.getSelectedList());
  const mode = useGameModeStore((state) => state.mode);
  const setMode = useGameModeStore((state) => state.setMode);
  const selectedGame = useGameSelectionStore((state) => state.selectedGame);
  const setSelectedGame = useGameSelectionStore((state) => state.setSelectedGame);
  const earnedCount = useDailyRewardsStore((state) => Object.keys(state.album.earned).length);
  const streak = useStreakStatus();
  // Paid content (Epic 36) isn't shown to children until the family unlock: no locks, no prices.
  const unlocks = useUnlocksStore((state) => state.unlocks);
  const games = playableGames(unlocks);
  const currentGame = effectiveGame(selectedGame, unlocks);
  const finalTestOpen = isFeatureUnlocked(unlocks, 'final-test');

  // Coming back to Home always re-locks the parent area, so a child can't wander from Home into
  // Parent View on a PIN the parent entered earlier (Epic 30).
  useEffect(() => {
    lockParentArea();
  }, [lockParentArea]);

  // Home is the root: Android's back key asks before closing (Epic 38). With the album or the
  // grown-ups drawer open, back closes that instead.
  useHardwareBack(confirmExitApp, !albumOpen && !drawerOpen);
  useHardwareBack(() => setDrawerOpen(false), drawerOpen);
  const showExit = canExitApp(Platform.OS);

  const handlePlay = () => {
    if (!activeChild) {
      router.replace('/whos-playing');
      return;
    }
    router.replace(currentGame === 'bee-line' ? '/bee-line' : '/play');
  };

  // A family with no children yet (e.g. a deep link straight to /home) goes through setup first.
  if (familyHydrated && !activeChild) {
    return <Redirect href="/parent-setup" />;
  }

  const chip = streak.isHydrated ? getHomeStreakChip(streak.status, streak.current) : null;
  const badge = getStickerBadge(earnedCount);
  const cardCount = games.length + 1; // plus the coming-soon card
  const showSwipeHint = carouselWidth > 0 && carouselOverflows(cardCount, CARD_WIDTH, CARD_GAP, carouselWidth - SIDE * 2);

  return (
    <ScreenWash colors={theme.wash.home}>
      <View style={styles.backdrop} pointerEvents="none">
        <HoneycombBackdrop width={windowWidth} height={300} />
      </View>

      <ScrollView
        importantForAccessibility={drawerOpen ? 'no-hide-descendants' : 'auto'}
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 14, paddingBottom: 96 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar: who's playing, how to play, stickers. */}
        <View style={[styles.row, styles.side]}>
          <Pressable
            testID="child-chip"
            accessibilityRole="button"
            accessibilityLabel={`Playing as ${activeChild?.name ?? 'nobody yet'}. Switch player.`}
            onPress={() => router.replace('/whos-playing')}
            style={({ pressed }) => [styles.childChip, pressed && styles.pressed]}
          >
            {activeChild ? <ChildAvatar emoji={activeChild.avatar} size={32} /> : null}
            <Text style={styles.childChipName} numberOfLines={1}>
              {activeChild?.name ?? 'Who?'}
            </Text>
            <Icon name="chevron-down" size={16} color={theme.neutral.slate} strokeWidth={2.5} />
          </Pressable>

          <View style={styles.flex} />

          <IconButton
            testID="instructions-button"
            accessibilityLabel="How to play"
            onPress={() => router.replace('/instructions')}
            style={styles.helpButton}
          >
            <Icon name="question" size={22} color={theme.palette.violet.edge} strokeWidth={2.6} />
          </IconButton>

          <View>
            <EdgeButton
              testID="sticker-album-button"
              accessibilityLabel={badge ? `Stickers. ${earnedCount} collected.` : 'Stickers'}
              ombre={theme.ombre.sticker}
              edgeColor={theme.palette.violet.edge}
              edge={theme.pressEdge.sm}
              radius={theme.radius.pill}
              onPress={() => setAlbumOpen(true)}
              hitSlop={4}
              faceStyle={styles.stickersFace}
            >
              <View style={styles.stickerStarCircle}>
                <StickerStar size={22} />
              </View>
              <Text style={styles.stickersText}>Stickers</Text>
            </EdgeButton>
            {badge ? (
              <View style={styles.badge} testID="sticker-count-badge" pointerEvents="none">
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ) : null}
            <View style={styles.sparkle} pointerEvents="none">
              <Sparkle size={12} />
            </View>
          </View>
        </View>

        {/* Greeting */}
        <View style={[styles.row, styles.side, styles.greeting]}>
          <Character characterId="mama-bear" size={80} style={styles.mamaBear} />
          <View style={styles.greetingText}>
            <Text style={styles.hi} numberOfLines={2} accessibilityRole="header">
              {getGreeting(activeChild?.name)}
            </Text>
            {chip ? (
              <View
                testID="home-streak-chip"
                accessible
                accessibilityLabel={getHomeStreakLabel(chip)}
                style={[styles.streakChip, chip.resting && styles.streakChipResting]}
              >
                {chip.resting ? <Text style={styles.zzz}>zzz</Text> : <Flame size={15} />}
                <Text style={[styles.streakText, chip.resting && styles.streakTextResting]}>{chip.text}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Game carousel */}
        <View style={[styles.row, styles.side, styles.sectionHead]}>
          <SectionLabel>Choose a game</SectionLabel>
          {showSwipeHint ? (
            <View style={styles.swipeHint}>
              <Text style={styles.swipeHintText}>Swipe for more</Text>
              <Icon name="arrow-right" size={14} color={theme.palette.violet.edge} strokeWidth={2.8} />
            </View>
          ) : null}
        </View>
        <View onLayout={(e) => setCarouselWidth(e.nativeEvent.layout.width)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_WIDTH + CARD_GAP}
            decelerationRate="fast"
            contentContainerStyle={styles.carousel}
          >
            {games.map((gameId) => {
              const selected = gameId === currentGame;
              const { Art, wash } = GAME_ART[gameId];
              return (
                <Pressable
                  key={gameId}
                  testID={`game-${gameId}`}
                  accessibilityRole="button"
                  aria-selected={selected}
                  accessibilityLabel={`${GAME_CONFIG[gameId].label}. ${GAME_CARD_BLURB[gameId]}`}
                  onPress={() => setSelectedGame(gameId)}
                  style={[styles.cardEdge, selected && styles.cardEdgeSelected]}
                >
                  {({ pressed }) => (
                    <View style={[styles.card, selected && styles.cardSelected, pressed && styles.cardPressed]}>
                      <View style={[styles.cardArt, { backgroundColor: wash }]}>
                        <Art />
                      </View>
                      {selected ? (
                        <View style={styles.tick}>
                          <Icon name="check" size={16} color={theme.neutral.white} strokeWidth={3.2} />
                        </View>
                      ) : null}
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {GAME_CONFIG[gameId].label}
                      </Text>
                      <Text style={styles.cardBlurb} numberOfLines={3}>
                        {GAME_CARD_BLURB[gameId]}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
            <View style={styles.comingSoon} testID="game-coming-soon" accessible accessibilityLabel="Coming soon. More games on the way!">
              <ComingSoonArt size={56} />
              <Text style={styles.comingSoonTitle}>Coming soon</Text>
              <Text style={styles.comingSoonText}>More games on the way!</Text>
            </View>
          </ScrollView>
        </View>

        {/* Challenge switch */}
        <View style={[styles.side, styles.sectionHead]}>
          <SectionLabel>Choose a challenge</SectionLabel>
        </View>
        <View style={[styles.side]}>
          <ColourSwitch
            options={GAME_MODES.map((gameMode) => ({
              id: gameMode,
              label: GAME_MODE_CONFIG[gameMode].label,
              colour: MODE_COLOUR[gameMode],
              testID: `mode-${gameMode}`,
            }))}
            value={mode}
            onChange={setMode}
          />
        </View>

        {/* Play */}
        <View style={[styles.side, styles.playWrap]}>
          <EdgeButton testID="play-button" accessibilityLabel="Play" color="honey" onPress={handlePlay} faceStyle={styles.playFace}>
            <PlayTriangle size={26} />
            <Text style={styles.playText}>Play</Text>
          </EdgeButton>
          <Pressable
            testID="lists-button"
            accessibilityRole="button"
            accessibilityLabel={selectedList ? `Words: ${selectedList.name}. Change word list.` : 'Pick a word list'}
            onPress={() => router.replace('/lists')}
            hitSlop={8}
            style={({ pressed }) => [styles.wordsLink, pressed && styles.pressed]}
          >
            <Text style={styles.wordsText}>
              {selectedList ? 'Words: ' : ''}
              <Text style={styles.wordsName}>{selectedList ? selectedList.name : 'Pick words'}</Text>
            </Text>
          </Pressable>
        </View>

        {finalTestOpen ? (
          <View style={styles.side}>
            <EdgeButton
              testID="final-test-button"
              accessibilityLabel="Final Test"
              ombre={theme.ombre.test}
              edgeColor={theme.palette.violet.edge}
              onPress={() => router.replace('/final-test')}
              faceStyle={styles.finalFace}
            >
              <View style={styles.capCircle}>
                <GradCap size={28} />
              </View>
              <Text style={styles.finalText}>Final Test</Text>
              <View style={styles.finalChevron}>
                <Icon name="chevron-right" size={18} color={theme.neutral.white} strokeWidth={3} />
              </View>
            </EdgeButton>
          </View>
        ) : null}
      </ScrollView>

      <GrownUpsTab onOpen={() => setDrawerOpen(true)} bottomInset={insets.bottom} hidden={drawerOpen} />
      <GrownUpsDrawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onNavigate={(route) => {
          setDrawerOpen(false);
          router.replace(route);
        }}
        onExit={showExit ? confirmExitApp : undefined}
        reduceMotion={reduceMotion}
        bottomInset={insets.bottom}
      />

      <StickerAlbumScreen
        visible={albumOpen}
        onClose={() => setAlbumOpen(false)}
        onPlay={() => {
          setAlbumOpen(false);
          handlePlay();
        }}
      />
    </ScreenWash>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 300, alignItems: 'center', overflow: 'hidden' },
  scroll: { flex: 1 },
  content: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  side: { paddingHorizontal: SIDE },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },

  childChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
    maxWidth: 150,
    paddingLeft: 6,
    paddingRight: 12,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.neutral.white,
  },
  childChipName: { fontFamily: theme.fonts.heading, fontSize: 17, color: theme.neutral.ink, flexShrink: 1 },
  helpButton: { marginRight: 8 },
  stickersFace: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 5, paddingRight: 16, minHeight: 44 },
  stickerStarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickersText: { fontFamily: theme.fonts.heading, fontSize: 16, color: theme.neutral.white },
  badge: {
    position: 'absolute',
    top: -9,
    right: -5,
    minWidth: 24,
    height: 24,
    paddingHorizontal: 5,
    borderRadius: 12,
    backgroundColor: theme.palette.honey.base,
    borderWidth: 2,
    borderColor: theme.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: theme.fonts.bodyHeavy, fontSize: 12, color: theme.neutral.ink },
  sparkle: { position: 'absolute', bottom: -4, left: -6 },

  greeting: { marginTop: 12, gap: 14 },
  mamaBear: { borderColor: theme.neutral.white, borderWidth: 4 },
  greetingText: { flex: 1, gap: 8 },
  hi: { fontFamily: theme.fonts.heading, fontSize: 28, color: theme.neutral.ink },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.neutral.white,
  },
  streakChipResting: { backgroundColor: theme.palette.violet.light },
  streakText: { fontFamily: theme.fonts.bodyHeavy, fontSize: 14, color: theme.palette.honey.ink },
  streakTextResting: { color: theme.palette.violet.ink },
  zzz: { fontFamily: theme.fonts.bodyHeavy, fontSize: 12, color: theme.palette.violet.ink },

  sectionHead: { marginTop: 16, marginBottom: 8, justifyContent: 'space-between' },
  swipeHint: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swipeHintText: { fontFamily: theme.fonts.bodyHeavy, fontSize: 13, color: theme.palette.violet.edge },

  carousel: { paddingHorizontal: SIDE, gap: CARD_GAP, paddingBottom: 6 },
  cardEdge: { width: CARD_WIDTH, borderRadius: theme.radius.lg, backgroundColor: theme.neutral.line, paddingBottom: theme.pressEdge.lg },
  cardEdgeSelected: { backgroundColor: theme.palette.violet.edge },
  card: {
    flex: 1,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.neutral.white,
    borderWidth: 3,
    borderColor: theme.neutral.white,
    padding: 7,
    paddingBottom: 12,
  },
  cardSelected: { borderColor: theme.palette.violet.base },
  cardPressed: { transform: [{ translateY: 3 }] },
  cardArt: { height: 86, borderRadius: 14, overflow: 'hidden', marginBottom: 8 },
  tick: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.palette.violet.base,
    borderWidth: 2,
    borderColor: theme.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontFamily: theme.fonts.heading, fontSize: 18, color: theme.neutral.ink, paddingHorizontal: 5, lineHeight: 22 },
  cardBlurb: { fontFamily: theme.fonts.body, fontSize: 13, color: theme.neutral.slate, paddingHorizontal: 5, marginTop: 2, lineHeight: 17 },
  comingSoon: {
    width: CARD_WIDTH,
    borderRadius: theme.radius.lg,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: theme.palette.violet.soft,
    backgroundColor: theme.palette.violet.light,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    marginBottom: theme.pressEdge.lg,
  },
  comingSoonTitle: { fontFamily: theme.fonts.headingSemi, fontSize: 18, color: theme.palette.violet.edge, textAlign: 'center' },
  comingSoonText: { fontFamily: theme.fonts.body, fontSize: 13, color: theme.neutral.slate, textAlign: 'center', marginTop: 2 },

  playWrap: { marginTop: 16 },
  playFace: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  playText: { fontFamily: theme.fonts.heading, fontSize: 30, color: theme.neutral.ink },
  wordsLink: { alignSelf: 'center', minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, marginTop: 4 },
  wordsText: { fontFamily: theme.fonts.body, fontSize: 15, color: theme.neutral.slate },
  wordsName: { fontFamily: theme.fonts.bodyHeavy, color: theme.palette.violet.edge },

  finalFace: { minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 12 },
  capCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finalText: { flex: 1, fontFamily: theme.fonts.heading, fontSize: 21, color: theme.neutral.white },
  finalChevron: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.glass,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
});
