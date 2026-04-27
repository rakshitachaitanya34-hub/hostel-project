import { useNavigate } from 'react-router-dom';
import { User, ChevronRight } from 'lucide-react';

const YEAR_LABEL = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };

function Avatar({ photo, name }) {
  if (photo) {
    return (
      <img
        src={`/${photo}`}
        alt={name}
        className="w-9 h-9 rounded-full object-cover border-2 border-primary-100"
      />
    );
  }
  return (
    <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center border-2 border-primary-200">
      <User className="w-4 h-4 text-primary-400" />
    </div>
  );
}

export default function StudentTable({ students }) {
  const navigate = useNavigate();

  const cols = [
    { label: 'Photo',       width: 'w-14' },
    { label: 'Name / USN',  width: 'min-w-[180px]' },
    { label: 'Branch',      width: '' },
    { label: 'Year',        width: '' },
    { label: 'Room',        width: '' },
    { label: 'Block',       width: '' },
    { label: 'Phone',       width: '' },
    { label: '',            width: 'w-28' }, // More Details
  ];

  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} className={c.width}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>
                <Avatar photo={s.photo} name={s.name} />
              </td>
              <td>
                <p className="font-semibold text-gray-800 text-sm">{s.name}</p>
                <p className="text-xs font-mono text-primary-600 mt-0.5">{s.usn}</p>
              </td>
              <td>
                <span className="badge badge-purple">{s.branch || '—'}</span>
              </td>
              <td className="text-gray-600 text-sm">
                {YEAR_LABEL[s.year] || s.year || '—'}
              </td>
              <td className="text-gray-700 text-sm font-medium">
                {s.room_number || '—'}
              </td>
              <td className="text-gray-700 text-sm">
                {s.block ? `Block ${s.block}` : '—'}
              </td>
              <td className="text-gray-600 text-sm">
                {s.phone || '—'}
              </td>
              <td>
                <button
                  id={`more-details-${s.id}`}
                  onClick={() => navigate(`/student/${s.id}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                             bg-primary-50 text-primary-700 font-semibold text-xs
                             hover:bg-primary-100 hover:text-primary-800 transition-colors"
                >
                  More Details
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
