/**
 * Where "Back" goes from each screen, and whether the app may offer Exit (Epic 38).
 *
 * Every screen is reached with `router.replace`, so there's no history stack to pop: Back is an
 * explicit target per route. The on-screen Back button and the Android hardware back key both use
 * this table, so they always agree.
 */

export type BackRoute = '/home' | '/lists' | '/parent' | '/children';

/** `exit` means there's nowhere to go back to: Home and first-time setup. On Android the hardware
 *  back key asks before closing the app there. */
export type BackAction = { kind: 'route'; href: BackRoute } | { kind: 'exit' };

const BACK_TARGETS: Record<string, BackAction> = {
  '/home': { kind: 'exit' },
  '/parent-setup': { kind: 'exit' },
  '/play': { kind: 'route', href: '/home' },
  '/bee-line': { kind: 'route', href: '/home' },
  '/final-test': { kind: 'route', href: '/home' },
  '/lists': { kind: 'route', href: '/home' },
  '/list-editor': { kind: 'route', href: '/lists' },
  '/instructions': { kind: 'route', href: '/home' },
  '/parent': { kind: 'route', href: '/home' },
  '/parent-gate': { kind: 'route', href: '/home' },
  '/whos-playing': { kind: 'route', href: '/home' },
  '/children': { kind: 'route', href: '/parent' },
  '/child-edit': { kind: 'route', href: '/children' },
  '/unlock': { kind: 'route', href: '/parent' },
};

/** Unknown routes go Home, the one screen that always works. */
const FALLBACK: BackAction = { kind: 'route', href: '/home' };

/** The back action for a pathname as `usePathname()` reports it (no query string, maybe a
 *  trailing slash on web). */
export function getBackAction(pathname: string): BackAction {
  const clean = pathname.split('?')[0].replace(/\/+$/, '') || '/';
  return BACK_TARGETS[clean] ?? FALLBACK;
}

/** Only Android lets an app close itself. iOS rejects apps that do, and a web page can't close
 *  its own tab, so Exit is hidden there. */
export function canExitApp(platformOS: string): boolean {
  return platformOS === 'android';
}

/** Every route that has a back rule, for the audit test. */
export const ROUTES_WITH_BACK_RULES = Object.keys(BACK_TARGETS);
