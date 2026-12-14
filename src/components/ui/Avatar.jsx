import { avatarIcon } from '../../core/avatars.js';

export default function Avatar({ id, size = 44, className = '', ...rest }) {
  const Ic = avatarIcon(id);
  return (
    <span className={'avatar ' + className} style={{ '--sz': size + 'px' }} {...rest}>
      <Ic size={Math.round(size * 0.5)} aria-hidden="true" />
    </span>
  );
}
