import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { theme } from '@/shared/lib/theme';

/** Line icons from the Honey Pop wireframes (24x24, round caps). Decorative: the button around
 *  each icon carries the accessibility label. */
export type IconName =
  | 'question'
  | 'chevron-down'
  | 'chevron-up'
  | 'chevron-right'
  | 'arrow-right'
  | 'lock'
  | 'close'
  | 'check'
  | 'chart'
  | 'book'
  | 'people'
  | 'star'
  | 'exit';

type IconProps = { name: IconName; size?: number; color?: string; strokeWidth?: number };

export function Icon({ name, size = 22, color = theme.neutral.ink, strokeWidth = 2.4 }: IconProps) {
  const stroke = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'question' ? (
        <>
          <Path d="M9 9a3 3 0 0 1 5.6 1.4c0 2-3 2.4-3 4.4" {...stroke} />
          <Path d="M11.6 18.5h.01" {...stroke} />
        </>
      ) : null}
      {name === 'chevron-down' ? <Path d="M6 9l6 6 6-6" {...stroke} /> : null}
      {name === 'chevron-up' ? <Path d="M6 15l6-6 6 6" {...stroke} /> : null}
      {name === 'chevron-right' ? <Path d="M9 6l6 6-6 6" {...stroke} /> : null}
      {name === 'arrow-right' ? <Path d="M5 12h14M13 6l6 6-6 6" {...stroke} /> : null}
      {name === 'lock' ? (
        <>
          <Rect x="5" y="11" width="14" height="10" rx="2" {...stroke} />
          <Path d="M8 11V8a4 4 0 0 1 8 0v3" {...stroke} />
        </>
      ) : null}
      {name === 'close' ? <Path d="M6 6l12 12M18 6L6 18" {...stroke} /> : null}
      {name === 'check' ? <Path d="M5 12.5l4.5 4.5L19 7.5" {...stroke} /> : null}
      {name === 'chart' ? <Path d="M4 20V10M10 20V4M16 20v-7M22 20H2" {...stroke} /> : null}
      {name === 'book' ? (
        <>
          <Path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" {...stroke} />
          <Path d="M4 19V5M8 7h6" {...stroke} />
        </>
      ) : null}
      {name === 'people' ? (
        <>
          <Circle cx="9" cy="8" r="3.2" {...stroke} />
          <Path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" {...stroke} />
          <Circle cx="17" cy="9" r="2.5" {...stroke} />
          <Path d="M16 14.2c2.4.1 4 1.7 4.5 4.8" {...stroke} />
        </>
      ) : null}
      {name === 'star' ? <Path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" {...stroke} /> : null}
      {name === 'exit' ? (
        <>
          <Path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" {...stroke} />
          <Path d="M15 8l4 4-4 4M19 12H9" {...stroke} />
        </>
      ) : null}
    </Svg>
  );
}
