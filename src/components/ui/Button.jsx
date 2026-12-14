import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const Button = forwardRef(function Button(
  { variant = 'secondary', size = 'md', icon: Icon, iconRight: IconR, loading = false, block = false, className = '', children, ...rest },
  ref
) {
  const cls = ['btn', 'btn--' + variant, size !== 'md' && 'btn--' + size, block && 'btn--block', !children && 'btn--icon', className].filter(Boolean).join(' ');
  return (
    <button ref={ref} type="button" className={cls} {...rest} disabled={loading || rest.disabled}>
      {loading ? <Loader2 className="spin" size={18} aria-hidden="true" /> : Icon ? <Icon size={18} aria-hidden="true" /> : null}
      {children ? <span>{children}</span> : null}
      {IconR && !loading ? <IconR size={18} aria-hidden="true" /> : null}
    </button>
  );
});
export default Button;
