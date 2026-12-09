import { StickerId, StickerRarity } from '@/stores/daily-rewards-logic';

export type CollectionId = string;

/** A yearly earn window as month-day pairs ('MM-DD'), inclusive, on the device's local date. A window
 *  whose start is after its end (e.g. '12-31' to '01-07') crosses New Year. */
export type HolidayWindow = { start: string; end: string };

export type StickerCollection = {
  id: CollectionId;
  /** Shown as the album section title. */
  name: string;
  /** Holiday collections only (Epic 35): its stickers can be earned only inside this window, and are
   *  kept forever once earned. A collection without a window is always open. */
  window?: HolidayWindow;
};

export type StickerDefinition = {
  id: StickerId;
  /** PLACEHOLDER art until real sticker illustrations exist (a follow-up). The album renders this
   *  glyph inside the hex slot, the same emoji-fallback approach Character.tsx uses before artwork. */
  emoji: string;
  name: string;
  rarity: StickerRarity;
  collection: CollectionId;
  /** Short enough for a parent to read aloud in one breath. */
  caption: string;
};

/**
 * Content-as-data registry for the sticker album (architecture 27.3/27.9).
 *
 * STICKER IDS ARE NEVER RENAMED OR REUSED. Saved albums refer to stickers by id, so changing or
 * recycling one would lose or swap a child's earned sticker. To retire a sticker, leave it here.
 *
 * To add a collection (e.g. a holiday set), add a row to STICKER_COLLECTIONS and give its stickers
 * that collection id. The album, the counts and Parent View pick it up with no code changes.
 * Collections, and the stickers within them, appear in the order written here.
 *
 * Names, captions and emoji are all PLACEHOLDERS for product review; real artwork is a follow-up.
 */
export const STICKER_COLLECTIONS: StickerCollection[] = [
  { id: 'core', name: 'The Buzz Bunch' },
  // Holiday collections (Epic 35), in calendar order. To add one (a birthday set, Diwali, Lunar New
  // Year...), add a row with its window and give 4 stickers that collection id. No code changes.
  // The windows are the roadmap's proposed dates (PLACEHOLDER: product may tune them; a test checks
  // they stay valid and never overlap).
  { id: 'new-year', name: 'New Year', window: { start: '12-31', end: '01-07' } },
  { id: 'valentines', name: "Valentine's", window: { start: '02-07', end: '02-14' } },
  // A fixed window, so the app never has to work out Easter's moving date.
  { id: 'spring', name: 'Spring', window: { start: '03-20', end: '04-30' } },
  { id: 'halloween', name: 'Halloween', window: { start: '10-17', end: '10-31' } },
  { id: 'winter', name: 'Winter Holidays', window: { start: '12-01', end: '12-30' } },
];

/** The core set: 30 common, 14 rare and 6 milestone (milestones are earned by streak length, see
 *  sticker-tuning.ts). Written in rarity order, which is the order the album shows them in. */
const CORE_STICKERS: StickerDefinition[] = [
  {
    id: 'sir-buzzworth',
    emoji: '🎩',
    name: 'Sir Buzzworth',
    rarity: 'common',
    collection: 'core',
    caption: 'A dapper bee who insists on wearing a tiny top hat, even mid-flight.',
  },
  {
    id: 'duchess-honeydrop',
    emoji: '👑',
    name: 'Duchess Honeydrop',
    rarity: 'common',
    collection: 'core',
    caption: "Never met a honey pot she didn't curtsy to first.",
  },
  {
    id: 'constable-stinger',
    emoji: '👮',
    name: 'Constable Stinger',
    rarity: 'common',
    collection: 'core',
    caption: 'Patrols the hive on official Bee Police business (mostly napping).',
  },
  {
    id: 'professor-waggledance',
    emoji: '🎓',
    name: 'Professor Waggledance',
    rarity: 'common',
    collection: 'core',
    caption: 'Teaches the other bees the finer points of the waggle dance.',
  },
  {
    id: 'chef-bzzz',
    emoji: '🍳',
    name: 'Chef Bzzz',
    rarity: 'common',
    collection: 'core',
    caption: 'Cooks pancakes so tall they need a ladder.',
  },
  {
    id: 'captain-wingly',
    emoji: '⚓',
    name: 'Captain Wingly',
    rarity: 'common',
    collection: 'core',
    caption: 'Sails a teacup across the pond and calls it a mighty ship.',
  },
  {
    id: 'dj-drone',
    emoji: '🎧',
    name: 'DJ Drone',
    rarity: 'common',
    collection: 'core',
    caption: 'Plays music so groovy the whole hive wiggles.',
  },
  {
    id: 'granny-clover',
    emoji: '🧶',
    name: 'Granny Clover',
    rarity: 'common',
    collection: 'core',
    caption: 'Knits tiny scarves for every caterpillar in the meadow.',
  },
  {
    id: 'buzzy-bumble',
    emoji: '🎈',
    name: 'Buzzy Bumble',
    rarity: 'common',
    collection: 'core',
    caption: 'Floats off on a balloon and forgets how to come down.',
  },
  {
    id: 'doctor-fuzzwick',
    emoji: '🩺',
    name: 'Doctor Fuzzwick',
    rarity: 'common',
    collection: 'core',
    caption: 'Cures every hiccup with one spoonful of honey.',
  },
  {
    id: 'pollen-the-painter',
    emoji: '🎨',
    name: 'Pollen the Painter',
    rarity: 'common',
    collection: 'core',
    caption: 'Paints the flowers brighter, and sometimes her own nose too.',
  },
  {
    id: 'zippy-zinnia',
    emoji: '🛹',
    name: 'Zippy Zinnia',
    rarity: 'common',
    collection: 'core',
    caption: 'Zooms around the garden on a skateboard made from a leaf.',
  },
  {
    id: 'mister-muffin',
    emoji: '🧁',
    name: 'Mister Muffin',
    rarity: 'common',
    collection: 'core',
    caption: 'Hides crumbs in his fuzzy coat for a snack later.',
  },
  {
    id: 'lady-lavender',
    emoji: '🌷',
    name: 'Lady Lavender',
    rarity: 'common',
    collection: 'core',
    caption: 'Smells so lovely that butterflies line up to say hello.',
  },
  {
    id: 'ollie-oops',
    emoji: '🙈',
    name: 'Ollie Oops',
    rarity: 'common',
    collection: 'core',
    caption: 'Bumps into a flower, says "Oops!", and does it again.',
  },
  {
    id: 'sergeant-snooze',
    emoji: '😴',
    name: 'Sergeant Snooze',
    rarity: 'common',
    collection: 'core',
    caption: 'Naps standing up, and still salutes in his sleep.',
  },
  {
    id: 'tilly-the-tinker',
    emoji: '🔧',
    name: 'Tilly the Tinker',
    rarity: 'common',
    collection: 'core',
    caption: 'Builds gadgets from acorn caps and spare buttons.',
  },
  {
    id: 'pogo-pete',
    emoji: '🌼',
    name: 'Pogo Pete',
    rarity: 'common',
    collection: 'core',
    caption: 'Bounces on every dandelion like a tiny trampoline.',
  },
  {
    id: 'rosie-ribbons',
    emoji: '🎀',
    name: 'Rosie Ribbons',
    rarity: 'common',
    collection: 'core',
    caption: 'Ties a bow on everything, even the hive door.',
  },
  {
    id: 'grumbly-gus',
    emoji: '🥣',
    name: 'Grumbly Gus',
    rarity: 'common',
    collection: 'core',
    caption: 'Grumbles at breakfast, then hums happily after one lick of honey.',
  },
  {
    id: 'wanda-wobble',
    emoji: '🤹',
    name: 'Wanda Wobble',
    rarity: 'common',
    collection: 'core',
    caption: 'Juggles three acorns and drops them all, very proudly.',
  },
  {
    id: 'sunny-sprout',
    emoji: '🌞',
    name: 'Sunny Sprout',
    rarity: 'common',
    collection: 'core',
    caption: 'Follows the sun around the garden all day long.',
  },
  {
    id: 'moonbeam-molly',
    emoji: '🌙',
    name: 'Moonbeam Molly',
    rarity: 'common',
    collection: 'core',
    caption: 'Hums lullabies to the fireflies at bedtime.',
  },
  {
    id: 'bertie-bookbee',
    emoji: '📚',
    name: 'Bertie Bookbee',
    rarity: 'common',
    collection: 'core',
    caption: 'Reads so many books that he gets lost inside the stories.',
  },
  {
    id: 'spelly-the-speller',
    emoji: '✏️',
    name: 'Spelly the Speller',
    rarity: 'common',
    collection: 'core',
    caption: 'Spells "honey" in four tries and cheers after every one.',
  },
  {
    id: 'dandy-dandelion',
    emoji: '🌬️',
    name: 'Dandy Dandelion',
    rarity: 'common',
    collection: 'core',
    caption: 'Makes a wish with every fluffy puff.',
  },
  {
    id: 'wiggles-the-waggler',
    emoji: '💃',
    name: 'Wiggles the Waggler',
    rarity: 'common',
    collection: 'core',
    caption: 'Waggle-dances so wildly that the whole hive joins in.',
  },
  {
    id: 'picnic-penny',
    emoji: '🧺',
    name: 'Picnic Penny',
    rarity: 'common',
    collection: 'core',
    caption: 'Packs eleven snacks and shares every single one.',
  },
  {
    id: 'raindrop-ralph',
    emoji: '☔',
    name: 'Raindrop Ralph',
    rarity: 'common',
    collection: 'core',
    caption: 'Splashes through puddles under a lily-pad umbrella.',
  },
  {
    id: 'goggle-gizmo',
    emoji: '🥽',
    name: 'Goggle Gizmo',
    rarity: 'common',
    collection: 'core',
    caption: 'Wears swimming goggles to zoom through the honey.',
  },
  {
    id: 'nectarine-the-bold',
    emoji: '🌻',
    name: 'Nectarine the Bold',
    rarity: 'rare',
    collection: 'core',
    caption: 'Flew all the way to the tallest sunflower and back before breakfast.',
  },
  {
    id: 'baron-von-beeswax',
    emoji: '🕯️',
    name: 'Baron von Beeswax',
    rarity: 'rare',
    collection: 'core',
    caption: 'Claims his family invented the honeycomb. Nobody can prove otherwise.',
  },
  {
    id: 'queen-bumblina',
    emoji: '👸',
    name: 'Queen Bumblina',
    rarity: 'rare',
    collection: 'core',
    caption: 'Rules the hive with a kind heart and a very wobbly crown.',
  },
  {
    id: 'wizard-whizzbuzz',
    emoji: '🧙',
    name: 'Wizard Whizzbuzz',
    rarity: 'rare',
    collection: 'core',
    caption: 'Casts spells that turn raindrops into lemonade.',
  },
  {
    id: 'astro-bee',
    emoji: '🚀',
    name: 'Astro-Bee',
    rarity: 'rare',
    collection: 'core',
    caption: 'Flew to the moon and says it smells like cheese.',
  },
  {
    id: 'captain-honeybeard',
    emoji: '🦜',
    name: 'Captain Honeybeard',
    rarity: 'rare',
    collection: 'core',
    caption: 'Hunts for buried treasure and always finds more honey.',
  },
  {
    id: 'ninja-nectar',
    emoji: '🥋',
    name: 'Ninja Nectar',
    rarity: 'rare',
    collection: 'core',
    caption: "So sneaky that even her own shadow can't find her.",
  },
  {
    id: 'sir-stingalot',
    emoji: '🛡️',
    name: 'Sir Stingalot',
    rarity: 'rare',
    collection: 'core',
    caption: 'Guards the hive from grumpy clouds with a very shiny shield.',
  },
  {
    id: 'beesaurus-rex',
    emoji: '🦖',
    name: 'Beesaurus Rex',
    rarity: 'rare',
    collection: 'core',
    caption: 'Roars a teeny-tiny roar, then asks for a hug.',
  },
  {
    id: 'buzzbot-3000',
    emoji: '🤖',
    name: 'Buzzbot 3000',
    rarity: 'rare',
    collection: 'core',
    caption: 'Beeps, boops and bakes the perfect honey cookie.',
  },
  {
    id: 'fairy-flutterwing',
    emoji: '🧚',
    name: 'Fairy Flutterwing',
    rarity: 'rare',
    collection: 'core',
    caption: 'Sprinkles glitter on sleepy flowers so they wake up smiling.',
  },
  {
    id: 'madame-mystic-mel',
    emoji: '🔮',
    name: 'Madame Mystic Mel',
    rarity: 'rare',
    collection: 'core',
    caption: 'Predicts that tomorrow there will be honey.',
  },
  {
    id: 'flurry-the-frosty',
    emoji: '❄️',
    name: 'Flurry the Frosty',
    rarity: 'rare',
    collection: 'core',
    caption: 'Wears three scarves and still says it is a little chilly.',
  },
  {
    id: 'rainbow-ribbon',
    emoji: '🌈',
    name: 'Rainbow Ribbon',
    rarity: 'rare',
    collection: 'core',
    caption: 'Slides down rainbows for fun and always lands in honey.',
  },
  {
    id: 'spark-the-starter',
    emoji: '🌟',
    name: 'Spark the Starter',
    rarity: 'milestone',
    collection: 'core',
    caption: 'Three days in a row! Spark lights up the hive to say hooray.',
  },
  {
    id: 'wow-week-wendy',
    emoji: '🏅',
    name: 'Wow Week Wendy',
    rarity: 'milestone',
    collection: 'core',
    caption: 'A whole week of play! Wendy hands out medals to everyone.',
  },
  {
    id: 'double-week-duke',
    emoji: '🏆',
    name: 'Double-Week Duke',
    rarity: 'milestone',
    collection: 'core',
    caption: 'Two weeks in a row, so Duke built a trophy out of honeycomb.',
  },
  {
    id: 'marvelous-mabel',
    emoji: '💎',
    name: 'Marvelous Mabel',
    rarity: 'milestone',
    collection: 'core',
    caption: 'A whole month! Her wings sparkle like tiny diamonds.',
  },
  {
    id: 'super-stripe',
    emoji: '🦸',
    name: 'Super Stripe',
    rarity: 'milestone',
    collection: 'core',
    caption: 'Sixty days of play! Super Stripe zooms in with a very flappy cape.',
  },
  {
    id: 'the-golden-honey-pot',
    emoji: '🍯',
    name: 'The Golden Honey Pot',
    rarity: 'milestone',
    collection: 'core',
    caption: "A legendary pot said to hold a whole hive's worth of honey.",
  },
];

/** Holiday stickers (Epic 35): 4 per holiday collection (3 common, 1 rare), earnable only inside that
 *  collection's window. Never drawn on an ordinary day; see sticker-earning-logic.ts. */
export const HOLIDAY_STICKERS: StickerDefinition[] = [
  {
    id: 'countdown-cora',
    emoji: '🎆',
    name: 'Countdown Cora',
    rarity: 'common',
    collection: 'new-year',
    caption: 'Counts down from ten, then forgets what comes after one.',
  },
  {
    id: 'party-popper-pip',
    emoji: '🎉',
    name: 'Party Popper Pip',
    rarity: 'common',
    collection: 'new-year',
    caption: 'Pops at midnight. And at breakfast. And at lunch.',
  },
  {
    id: 'resolution-rex',
    emoji: '📝',
    name: 'Resolution Rex',
    rarity: 'common',
    collection: 'new-year',
    caption: 'This year he promises to buzz more quietly. BZZZZ!',
  },
  {
    id: 'sparkle-hat-sadie',
    emoji: '🥳',
    name: 'Sparkle Hat Sadie',
    rarity: 'rare',
    collection: 'new-year',
    caption: 'Her party hat is taller than she is. Much, much taller.',
  },
  {
    id: 'bee-mine-benny',
    emoji: '💌',
    name: 'Bee Mine Benny',
    rarity: 'common',
    collection: 'valentines',
    caption: 'Writes a card for every flower in the garden.',
  },
  {
    id: 'honey-hug-holly',
    emoji: '🤗',
    name: 'Honey Hug Holly',
    rarity: 'common',
    collection: 'valentines',
    caption: 'Gives the stickiest hugs in the whole hive.',
  },
  {
    id: 'petal-posy',
    emoji: '🌹',
    name: 'Petal Posy',
    rarity: 'common',
    collection: 'valentines',
    caption: 'Hides inside roses and pops out to say hello.',
  },
  {
    id: 'cupid-buzz',
    emoji: '💘',
    name: 'Cupid Buzz',
    rarity: 'rare',
    collection: 'valentines',
    caption: 'His tiny arrows are made of honey. Very sticky, very sweet.',
  },
  {
    id: 'egg-hunt-elsie',
    emoji: '🥚',
    name: 'Egg Hunt Elsie',
    rarity: 'common',
    collection: 'spring',
    caption: 'Found twelve eggs. Lost thirteen. Still counting.',
  },
  {
    id: 'bunny-ears-bo',
    emoji: '🐰',
    name: 'Bunny Ears Bo',
    rarity: 'common',
    collection: 'spring',
    caption: 'Wears bunny ears and hops instead of flying.',
  },
  {
    id: 'hatchling-hattie',
    emoji: '🐣',
    name: 'Hatchling Hattie',
    rarity: 'common',
    collection: 'spring',
    caption: 'Just hatched and already buzzing about it.',
  },
  {
    id: 'chocolate-chip',
    emoji: '🍫',
    name: 'Chocolate Chip',
    rarity: 'rare',
    collection: 'spring',
    caption: 'Swapped honey for chocolate. Just for one week. Maybe two.',
  },
  {
    id: 'pumpkin-patch-percy',
    emoji: '🎃',
    name: 'Pumpkin Patch Percy',
    rarity: 'common',
    collection: 'halloween',
    caption: 'Carved a smile on his pumpkin. It smiled back.',
  },
  {
    id: 'boo-bee',
    emoji: '👻',
    name: 'Boo Bee',
    rarity: 'common',
    collection: 'halloween',
    caption: 'Tries very hard to be spooky, but always giggles first.',
  },
  {
    id: 'bat-wing-betty',
    emoji: '🦇',
    name: 'Bat Wing Betty',
    rarity: 'common',
    collection: 'halloween',
    caption: 'Stuck bat wings on her bee wings. Now she flies in circles.',
  },
  {
    id: 'broomstick-bea',
    emoji: '🧹',
    name: 'Broomstick Bea',
    rarity: 'rare',
    collection: 'halloween',
    caption: 'Her magic spell turns broccoli into honey cake. Nearly.',
  },
  {
    id: 'snowbee-sam',
    emoji: '⛄',
    name: 'Snowbee Sam',
    rarity: 'common',
    collection: 'winter',
    caption: 'Built a snowman with tiny wings. Brrr-zzz!',
  },
  {
    id: 'cocoa-cuddles',
    emoji: '☕',
    name: 'Cocoa Cuddles',
    rarity: 'common',
    collection: 'winter',
    caption: 'Warms her toes on a mug of hot cocoa.',
  },
  {
    id: 'jingle-buzz',
    emoji: '🔔',
    name: 'Jingle Buzz',
    rarity: 'common',
    collection: 'winter',
    caption: 'Wears bells on his wings so everyone hears him coming.',
  },
  {
    id: 'gift-wrap-gwen',
    emoji: '🎁',
    name: 'Gift Wrap Gwen',
    rarity: 'rare',
    collection: 'winter',
    caption: 'Wraps every present twice, just to be sure.',
  },
];

/** Every sticker, core then holidays. This is what the album, earning and Parent View read. */
export const STICKER_CATALOG: StickerDefinition[] = [...CORE_STICKERS, ...HOLIDAY_STICKERS];

export function getStickerById(id: StickerId): StickerDefinition | undefined {
  return STICKER_CATALOG.find((sticker) => sticker.id === id);
}
