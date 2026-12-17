export function Stats({ items }: { items: [string, string | number, any][] }) {
  return (
    <div className="stats-grid">
      {items.map(([label, value, Icon]) => (
        <div className="stat" key={label}>
          <div className="row-between">
            <span>{label}</span>
            <Icon size={20} />
          </div>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}
