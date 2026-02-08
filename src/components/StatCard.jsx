export default function StatCard({ label, value, hint }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <h3>{value ?? 0}</h3>
      {hint ? <span>{hint}</span> : null}
    </article>
  );
}
