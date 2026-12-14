import { WifiOff } from 'lucide-react';
import { usePwa } from '../../state/PwaContext.jsx';
import useT from '../../state/useT.js';

export default function OfflineIndicator() {
  const { online } = usePwa();
  const t = useT();
  if (online) return null;
  return <div className="offline" role="status"><WifiOff size={16} aria-hidden="true" />{t('pwa.offline')}</div>;
}
