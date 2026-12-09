import { FinalTestScreen } from '@/features/final-test/screens/FinalTestScreen';
import { RequireUnlock } from '@/features/purchases';

export default function FinalTestRoute() {
  return (
    <RequireUnlock feature="final-test">
      <FinalTestScreen />
    </RequireUnlock>
  );
}
