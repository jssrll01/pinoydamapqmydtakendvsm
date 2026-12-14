export default function ProgressBar({ value, label }) {
  const p = Math.max(0, Math.min(100, value || 0));
  return (
    <div className="pbar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)}>
      <div className="pbar__fill" style={{ transform: 'scaleX(' + p / 100 + ')' }} />
    </div>
  );
}
