import { Link } from 'react-router-dom';

export default function StatCard({ icon: Icon, label, value, color = 'orange', to }) {
  const body = (
    <>
      <div className={`stat-icon ${color}`}>{Icon && <Icon size={17} />}</div>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </>
  );
  return to ? (
    <Link to={to} className="stat-card">{body}</Link>
  ) : (
    <div className="stat-card">{body}</div>
  );
}
