# Mama Bears' Spelling Bee — Music Soundtrack Design

Four instrumental tracks for the game, written as ready-to-paste Suno prompts. Each prompt is under 1,000 characters.

## The sound of the world

**One family of instruments across every track**, so the game sounds like one place: ukulele, glockenspiel, marimba, pizzicato strings, soft clarinet or bassoon for comedy, light hand percussion, and a "buzzy" kazoo or muted-trumpet colour for the bees. Think a warm, slightly silly Saturday-morning cartoon, not a pop song.

**Rules for every track**
- **Instrumental only.** The game speaks each spelling word aloud, so no vocals, choirs, "oohs" or chants.
- **Leave room for speech.** Keep the 1–4 kHz range (where the voice sits) uncluttered: no busy lead melody under gameplay and no shrill synths.
- **Major keys, bright and friendly.** No minor-key menace, even for the chase. The villains are silly, not scary.
- **Steady, with no big build, drop or fade.** The game loops the tracks itself, so each one should feel the same from start to finish.
- **Short.** 30–60 seconds is plenty for a loop.

## How to use these in Suno

1. Use **Custom** mode and switch **Instrumental** on.
2. Paste the prompt into **Style of Music** (or the song description), and set the **Title** to the file name below.
3. If your Suno version has **Exclude Styles**, paste: `vocals, choir, lyrics, rap, dubstep, heavy metal, distorted guitar, horror, minor key, EDM drop`
4. Generate several takes and pick the one with the steadiest groove and the least intro and outro. Suno usually adds an intro and ending. Those get trimmed off so the track loops cleanly; Claude can do this with `ffmpeg`, or use Audacity.
5. Download as **MP3** and save it into `src/assets/music/` with the exact file name below.

---

## 1. `home-theme.mp3`: Home screen

**Job:** a warm welcome that makes the app feel like a place, while the child picks a game. It loops indefinitely, so it must not get annoying.

**Suno prompt**

```
Cheerful instrumental children's cartoon theme for a cozy honey-bee spelling game. Warm and welcoming, like walking into Mama Bear's sunny kitchen. Bouncy ukulele strumming, glockenspiel melody, soft marimba, pizzicato strings, gentle shaker and light hand claps. Playful bassoon answering the melody now and then for a little comedy. Major key, 100 BPM, relaxed swing. Simple, hummable four-bar melody that repeats with small variations. Even energy throughout: no big intro, no build-up, no drop, no ending, made to loop seamlessly. Mid-range and soft, never shrill, leaving space for a spoken voice on top. No vocals, no choir, no lyrics. Sweet, silly, safe and happy, for children aged 5 to 9.
```

---

## 2. `gameplay-loop.mp3`: under Honey Pot Flick and Bee Line

**Job:** a light rhythmic bed that keeps energy up while a child concentrates and listens for the spoken word. This is the most important track to keep **quiet and sparse**. It's background, not a song.

**Suno prompt**

```
Light, focused instrumental background loop for a children's spelling game, played under spoken words. Playful and curious, like busy bees at work. Steady pizzicato strings and soft marimba ostinato, gentle woodblock and shaker groove, warm upright bass. A tiny buzzy muted-trumpet or kazoo figure every few bars, like a bee flying past. Major key, 110 BPM, steady and even. Sparse and uncluttered: no lead melody fighting for attention, lots of space in the middle frequencies so a voice is always clear. Consistent energy from start to finish, no intro, no build, no drop, no ending, made to loop seamlessly. No vocals, no choir, no lyrics. Calm enough to think, fun enough to smile. Cartoon underscore for ages 5 to 9.
```

---

## 3. `bee-line-impossible-chase.mp3`: Bee Line, Impossible!! mode

**Job:** comic urgency while the fuse burns down. **The game speeds this track up from 1.0× to 1.4× over the attempt**, so it starts at a moderate tempo (about 168 BPM by the end) and has a clean, simple arrangement that stays fun when sped up. Exciting, never scary: a cartoon chase, not a thriller.

**Suno prompt**

```
Instrumental comedic cartoon chase loop for a children's game, a silly race against a fizzing fuse. Exciting and funny, never scary. Driving tick-tock woodblock and snare pattern, fast pizzicato strings, bouncy tuba bass, glockenspiel runs, and a zippy kazoo or muted trumpet buzzing like a hurried bee. Slapstick slide whistle accent now and then. Major key, 120 BPM, tight and punchy, clean simple arrangement that still sounds great when sped up. Constant energy from the first beat, no intro, no build-up, no drop, no ending, made to loop seamlessly. Mid-range and bright but not shrill, leaving room for a spoken word. No vocals, no choir, no lyrics, no menace, no minor key. Think classic cartoon chase scene for ages 5 to 9.
```

---

## 4. `victory-fanfare.mp3`: word completed

**Job:** a short burst of joy when a word is spelled correctly. **Not a loop.** It plays once over the confetti, and it'll be heard many times per session, so it should be short, sweet and not grating.

**Suno prompt**

```
Very short instrumental victory fanfare for a children's spelling game, played when a child spells a word correctly. 6 to 8 seconds long. Bright, proud and silly: a quick rising glockenspiel and marimba flourish, a cheerful muted-trumpet or kazoo fanfare, a little snare roll, a cymbal sparkle and a happy final chord with a tiny comic button at the end, like a bee doing a twirl. Major key, energetic tempo. Starts instantly with no intro and ends cleanly on the final chord, no fade, no loop. Warm and celebratory, never loud or harsh, pleasant to hear many times in a row. No vocals, no choir, no lyrics. Classic cartoon success sting for ages 5 to 9.
```

---

## After you've downloaded them

- **Check each one on a phone speaker** with the game's spoken word playing over it. If the word is hard to hear, pick a sparser take.
- **Loudness:** the game will need a music volume level below the voice, and a parent music on/off switch. That's part of the Music epic, not something to fix in Suno.
- **Rights:** keep proof that each track was made on a paid Suno plan (the song page or a screenshot) in case an app store asks.
