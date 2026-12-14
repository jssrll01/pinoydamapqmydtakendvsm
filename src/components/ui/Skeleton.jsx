export function Sk({ w = '100%', h = 16, r, round = false, className = '', style }) {
  return <div className={'sk' + (round ? ' sk--round' : '') + (className ? ' ' + className : '')} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
}
export function SkLines({ n = 3, gap = 8 }) {
  return (
    <div style={{ display: 'grid', gap }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <Sk key={i} h={14} w={i === n - 1 ? '60%' : '100%'} />)}
    </div>
  );
}
