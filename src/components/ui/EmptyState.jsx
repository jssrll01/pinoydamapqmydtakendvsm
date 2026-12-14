export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty weave">
      {Icon ? <div className="empty__ic"><Icon size={32} aria-hidden="true" /></div> : null}
      <h3>{title}</h3>
      {text ? <p>{text}</p> : null}
      {action || null}
    </div>
  );
}
