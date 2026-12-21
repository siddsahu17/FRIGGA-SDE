// One number on the dashboard, such as "Interview: 2".

/** @param {{ label: string, value: number }} props */
export default function StatCard({ label, value }) {
  return (
    <div className="card stat-card">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
