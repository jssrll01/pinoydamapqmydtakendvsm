export default function Segmented({ value, options, onChange, label }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={{ '--n': options.length }}>
      <span className="seg__thumb" style={{ transform: 'translateX(' + i * 100 + '%)' }} aria-hidden="true" />
      {options.map((o) => {
        const Ic = o.icon;
        return (
          <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value}
            className={'seg__opt' + (o.value === value ? ' is-on' : '')} onClick={() => onChange(o.value)}>
            {Ic ? <Ic size={16} aria-hidden="true" /> : null}
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
