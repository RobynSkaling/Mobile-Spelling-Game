import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { theme } from '@/shared/lib/theme';

/** Small illustrations from the Honey Pop wireframes: game card art, the Stickers star, the streak
 *  flame, the Final Test cap, the Play triangle and the coming-soon controller. All decorative. */

const { honey, leaf, violet, peach, sky } = theme.palette;
const { ink, white, line } = theme.neutral;
const { honeyGlow, flame } = theme.art;

const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

function LetterTile({ x, y, angle, letter, color = violet.base }: { x: number; y: number; angle: number; letter: string; color?: string }) {
  const cx = x + 12;
  const cy = y + 12;
  const rotate = `rotate(${angle} ${cx} ${cy})`;
  return (
    <G>
      <Rect x={x} y={y} width={24} height={24} rx={6} fill={line} transform={rotate} />
      <Rect x={x} y={y} width={24} height={22} rx={6} fill={white} transform={rotate} />
      <SvgText x={cx} y={y + 17} textAnchor="middle" fontFamily={theme.fonts.heading} fontSize={15} fontWeight="700" fill={color} transform={rotate}>
        {letter}
      </SvgText>
    </G>
  );
}

export function HoneyPotFlickArt() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 145 104" {...hidden}>
      <Path d="M18 92 Q 44 4 96 50" fill="none" stroke={honey.edge} strokeWidth={2.5} strokeDasharray="2 6" strokeLinecap="round" />
      <Path d="M10 98 q12 -2 20 -14" fill="none" stroke={honey.ink} strokeWidth={3} strokeLinecap="round" />
      <Path d="M24 83 l7 0 l-1 7" fill="none" stroke={honey.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <LetterTile x={22} y={22} angle={-14} letter="C" />
      <LetterTile x={52} y={8} angle={8} letter="A" />
      <Path d="M76 58c-4 12-3 27 6 36h38c9-9 10-24 6-36z" fill={honey.base} />
      <Ellipse cx={101} cy={58} rx={27} ry={7} fill={honeyGlow} />
      <Path d="M84 60c0 6 4 6 4 0" fill={honeyGlow} />
      <Circle cx={93} cy={76} r={2.6} fill={ink} />
      <Circle cx={109} cy={76} r={2.6} fill={ink} />
      <Path d="M95 83q6 5 12 0" fill="none" stroke={ink} strokeWidth={2.2} strokeLinecap="round" />
      <LetterTile x={88} y={30} angle={-6} letter="T" />
    </Svg>
  );
}

export function BeeLineArt() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 145 104" {...hidden}>
      <Defs>
        <ClipPath id="homeBeeBody">
          <Ellipse cx={96} cy={52} rx={15} ry={12} />
        </ClipPath>
      </Defs>
      <Circle cx={128} cy={86} r={5} fill={peach.base} />
      <Circle cx={136} cy={86} r={5} fill={peach.base} />
      <Circle cx={132} cy={80} r={5} fill={peach.base} />
      <Circle cx={132} cy={92} r={5} fill={peach.base} />
      <Circle cx={132} cy={86} r={3.5} fill={honeyGlow} />
      <Path d="M14 92 C 30 84, 44 74, 62 70 S 84 58, 90 54" fill="none" stroke={leaf.base} strokeWidth={18} strokeLinecap="round" opacity={0.25} />
      <LetterTile x={10} y={72} angle={-10} letter="B" />
      <LetterTile x={42} y={58} angle={-4} letter="E" />
      <Circle cx={126} cy={22} r={17} fill="none" stroke={leaf.base} strokeWidth={2.5} strokeDasharray="3 5" />
      <LetterTile x={114} y={10} angle={0} letter="E" color={leaf.ink} />
      <Ellipse cx={90} cy={38} rx={7} ry={10} fill={white} stroke={sky.soft} strokeWidth={1.5} transform="rotate(-25 90 38)" />
      <Ellipse cx={101} cy={37} rx={7} ry={10} fill={white} stroke={sky.soft} strokeWidth={1.5} transform="rotate(20 101 37)" />
      <Path d="M81 52l-6 0l6-4z" fill={ink} />
      <Ellipse cx={96} cy={52} rx={15} ry={12} fill={honey.base} />
      <G clipPath="url(#homeBeeBody)">
        <Rect x={88} y={38} width={4} height={28} fill={ink} />
        <Rect x={96} y={38} width={4} height={28} fill={ink} />
      </G>
      <Circle cx={106} cy={49} r={2.4} fill={ink} />
      <Path d="M104 55q3 3 6 0" fill="none" stroke={ink} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M118 40l5-5" stroke={leaf.base} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

export function ComingSoonArt({ size = 56 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Rect x={3} y={7} width={18} height={12} rx={6} fill={violet.base} opacity={0.35} />
      <Circle cx={8.5} cy={13} r={1.6} fill={violet.edge} />
      <Path d="M14.5 12h3M16 10.5v3" stroke={violet.edge} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function StickerStar({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.3l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z" fill={honey.base} stroke={honey.edge} strokeWidth={1.2} strokeLinejoin="round" />
      <Circle cx={10} cy={11.5} r={1.1} fill={ink} />
      <Circle cx={14} cy={11.5} r={1.1} fill={ink} />
      <Path d="M10.4 14q1.6 1.3 3.2 0" fill="none" stroke={ink} strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

export function Sparkle({ size = 12, color = honey.base }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" fill={color} />
    </Svg>
  );
}

export function Flame({ size = 15, color = flame }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 3s0-3 0-6z" fill={color} />
    </Svg>
  );
}

export function PlayTriangle({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Path d="M7 4.5v15l12-7.5z" fill={ink} />
    </Svg>
  );
}

export function GradCap({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      <Path d="M2.5 9l9.5-5 9.5 5-9.5 5z" fill={violet.edge} />
      <Path d="M6.5 11.2V16c3.3 2.4 7.7 2.4 11 0v-4.8L12 14z" fill={violet.base} />
      <Path d="M21 9.5v5" stroke={honey.base} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={21} cy={15.5} r={1.6} fill={honey.base} />
    </Svg>
  );
}

/** Faint honeycomb lines for the top of Home, fading out lower down (the wireframe's backdrop). */
export function HoneycombBackdrop({ width, height }: { width: number; height: number }) {
  const r = 28;
  const w = Math.sqrt(3) * r;
  const rows = Math.ceil(height / (1.5 * r)) + 1;
  const cols = Math.ceil(width / w) + 1;
  const hexes: string[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0);
      const cy = row * 1.5 * r;
      const points = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      });
      hexes.push(`M${points.join('L')}Z`);
    }
  }
  return (
    <Svg width={width} height={height} {...hidden}>
      <Defs>
        <LinearGradient id="honeycombFade" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={honey.soft} stopOpacity={0.8} />
          <Stop offset="1" stopColor={honey.soft} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d={hexes.join('')} fill="none" stroke="url(#honeycombFade)" strokeWidth={1.5} />
    </Svg>
  );
}
