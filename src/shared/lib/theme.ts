// "Honey Pop" palette (Epic 41): the approved UI redesign in docs/design/wireframes/.
// Every colour used in the app lives here; theme-colors.test.ts fails on a hex literal anywhere else.

/** One core colour with its family: `edge` is the pressed-edge/darker shade, `soft` and `light` are
 * tints for fills and washes, and `ink` is the text colour that reads on its light tint. */
type Swatch = { base: string; edge: string; soft: string; light: string; ink: string };

const honey: Swatch = { base: '#FFB627', edge: '#E0901A', soft: '#FFE3A3', light: '#FFF4DC', ink: '#8A5A00' };
const sky: Swatch = { base: '#4FA3F7', edge: '#2A6FC4', soft: '#B9DAFC', light: '#E2F0FF', ink: '#2A6FC4' };
const leaf: Swatch = { base: '#2BB673', edge: '#1E8C57', soft: '#A8E6C6', light: '#E4F7EC', ink: '#1E8C57' };
const violet: Swatch = { base: '#6C5CE7', edge: '#4B3DC0', soft: '#C9C2F5', light: '#EEEBFF', ink: '#4B3DC0' };
const peach: Swatch = { base: '#FF8A65', edge: '#E0603A', soft: '#FFC3AE', light: '#FFE6DA', ink: '#A6401F' };

const ink = '#1B1F3B';
const slate = '#4A5072';
const white = '#FFFFFF';
const line = '#E2E6F0';
const mist = '#EEF0F6';
/** A not-ready button on the light washes: grey enough to read as "not yet", never as an error. */
const disabled = '#C9CEDC';
/** Only ever inside the sticker ombre: violet to peach muddies without it. */
const orchid = '#A55EEA';

export const theme = {
  palette: { honey, sky, leaf, violet, peach },
  neutral: { ink, slate, white, line, mist, orchid, disabled },

  /** See-through white for a chip sitting on a coloured or ombre button. */
  glass: 'rgba(255, 255, 255, 0.25)',

  /** Older names the not-yet-restyled screens still use (Epic 42 moves them onto the palette). */
  colors: {
    primary: peach.edge, // "wrong/miss" feedback and warnings
    secondary: violet.base, // secondary actions, letter tiles
    accent: violet.base, // celebration, success feedback (kept well apart from the peach "miss")
    gold: honey.base, // honey pots, rewards, the "selected" state
    success: leaf.base, // go/play actions
    background: sky.light, // page background
    surface: white,
    text: ink,
    muted: slate,
    rest: violet.soft, // calm/"resting" streak states only, never a failure colour (UX Step 22)
    inactive: disabled, // a button that isn't ready yet; text on it uses `muted`
  },

  /** Gradients as colour stops plus optional locations, ready for expo-linear-gradient. */
  ombre: {
    sticker: { colors: [violet.base, orchid, peach.base], locations: [0, 0.55, 1] },
    test: { colors: [violet.base, sky.base, peach.base], locations: [0, 0.55, 1] },
    meadow: { colors: [leaf.base, sky.base, violet.base], locations: [0, 0.5, 1] }, // spare
  },

  /** Faded two-stop screen backgrounds, top to bottom. No plain white screens. */
  wash: {
    home: [honey.light, sky.light],
    honeyPotFlick: [honey.light, peach.light],
    beeLine: [leaf.light, sky.light],
    album: [honey.light, leaf.light],
    parent: [sky.light, honey.light],
    familyUnlock: [honey.light, sky.light],
    grownUpsSheet: [sky.light, leaf.light, honey.light],
    stickerEarned: [violet.base, sky.base],
  },

  /** Sticker tiles by kind: fill, dashed border for the not-yet-found ones, and the name colour. */
  stickerTile: {
    everyday: { fill: sky.light, border: sky.soft, name: sky.ink },
    holiday: { fill: honey.light, border: honey.soft, name: honey.ink },
    mystery: { fill: violet.light, border: violet.soft, name: violet.ink },
    rareMystery: { fill: peach.light, border: peach.soft, name: peach.ink },
  },

  /** Illustration-only shades (honey glow, the streak flame). */
  art: { honeyGlow: '#FFD36E', flame: '#FF8A00' },

  /** Shadow tint behind cards and sheets. */
  shadow: ink,

  /** Set the family, not fontWeight: each weight is its own loaded font. */
  fonts: {
    heading: 'Fredoka_700Bold',
    headingSemi: 'Fredoka_600SemiBold',
    body: 'Nunito_700Bold',
    bodySemi: 'Nunito_600SemiBold',
    bodyHeavy: 'Nunito_800ExtraBold',
  },

  radius: { sm: 12, md: 18, lg: 22, xl: 28, pill: 999 },

  /** How far the darker edge shows under a pressable, in points. */
  pressEdge: { sm: 4, lg: 6 },

  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
};

export type PaletteName = keyof typeof theme.palette;
