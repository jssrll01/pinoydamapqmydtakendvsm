import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Button from '../components/ui/Button.jsx';
import useT from '../state/useT.js';

export default function NotFound() {
  return <Gate variant="form" ms={120}><NotFoundInner /></Gate>;
}

function NotFoundInner() {
  const t = useT();
  const nav = useNavigate();
  return (
    <div style={{ paddingTop: 40 }}>
      <EmptyState icon={Compass} title={t('notfound.title')} text={t('notfound.body')}
        action={<Button variant="primary" onClick={() => nav('/', { replace: true })}>{t('error.home')}</Button>} />
    </div>
  );
}
