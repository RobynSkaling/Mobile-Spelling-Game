import React from 'react';
import { Redirect } from 'expo-router';
import { PaidFeature } from '@/data/purchases/family-unlock';
import { useFeatureUnlocked } from '@/stores/unlocks-store';

type RequireUnlockProps = {
  feature: PaidFeature;
  children: React.ReactNode;
};

/** Wraps a paid screen (Epic 36). Until the family unlock, a child who lands here (an old link, a
 *  remembered game) goes quietly back Home: no price, no purchase prompt. Waits for the saved unlocks
 *  to load first, so an unlocked family is never bounced at launch. */
export function RequireUnlock({ feature, children }: RequireUnlockProps) {
  const { unlocked, ready } = useFeatureUnlocked(feature);
  if (!ready) {
    return null;
  }
  if (!unlocked) {
    return <Redirect href="/home" />;
  }
  return <>{children}</>;
}
