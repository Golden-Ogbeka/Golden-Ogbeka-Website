import dynamic from 'next/dynamic';
import { useOccasion } from '../../../utils/occasion';

// Only downloaded on festive days.
const FallCanvas = dynamic(() => import('./FallCanvas'), { ssr: false });

/** Confetti or snow layer. Lives in _app so it keeps falling across page changes. */
export default function FestiveFall() {
  const occasion = useOccasion();
  return occasion ? <FallCanvas occasion={occasion} /> : null;
}
