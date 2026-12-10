interface StatCardProps {
  label: string;
  value: number | string;
  tone?: 'maroon' | 'gold' | 'green' | 'blue';
  note?: string;
}

/** Dashboard summary tile. */
export default function StatCard({ label, value, tone = 'maroon', note }: StatCardProps) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}</strong>
      {note && <span className="stat-card__note">{note}</span>}
    </div>
  );
}
