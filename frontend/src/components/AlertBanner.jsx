export default function AlertBanner({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="alert-banner">
      <span className="alert-icon">⚠</span>
      <span>
        <strong>{items.length}</strong> item{items.length > 1 ? 's are' : ' is'} at or below reorder threshold:{' '}
        {items.map((i) => i.name).join(', ')}
      </span>
    </div>
  );
}
