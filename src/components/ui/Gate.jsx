import useReady from '../../hooks/useReady.js';
import { PageSkeleton } from '../skeletons/RouteSkeleton.jsx';

export default function Gate({ variant = 'form', ms = 320, children }) {
  const ok = useReady(ms);
  return ok ? children : <PageSkeleton variant={variant} />;
}
