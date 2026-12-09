import { BeeLineScreen } from '@/features/play/screens/BeeLineScreen';
import { RequireUnlock } from '@/features/purchases';

export default function BeeLineRoute() {
  return (
    <RequireUnlock feature="bee-line">
      <BeeLineScreen />
    </RequireUnlock>
  );
}
