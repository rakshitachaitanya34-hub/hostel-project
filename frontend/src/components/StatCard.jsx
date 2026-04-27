export default function StatCard({ icon, label, value, color = 'purple' }) {
  const colors = {
    purple: 'bg-primary-600 text-white',
    indigo: 'bg-indigo-600 text-white',
    violet: 'bg-violet-600 text-white',
  };

  return (
    <div className="card flex items-center gap-4 py-4">
      <div className={`p-3 rounded-xl ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-800 mt-0.5">{value ?? '—'}</p>
      </div>
    </div>
  );
}
