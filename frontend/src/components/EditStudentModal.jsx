import { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { updateStudent } from '../api/index.js';
import toast from 'react-hot-toast';

const SECTIONS = [
  {
    title: 'Personal Info',
    fields: [
      { key: 'name',  label: 'Full Name', type: 'text' },
      { key: 'email', label: 'Email',     type: 'email' },
      { key: 'phone', label: 'Phone',     type: 'text' },
      { key: 'branch',label: 'Branch',    type: 'text' },
      { key: 'year',  label: 'Year',      type: 'select',
        options: [{ v:'1',l:'1st Year'},{v:'2',l:'2nd Year'},{v:'3',l:'3rd Year'},{v:'4',l:'4th Year'}] },
    ],
  },
  {
    title: 'Hostel Info',
    fields: [
      { key: 'room_number', label: 'Room Number', type: 'text' },
      { key: 'floor',       label: 'Floor',       type: 'text' },
      { key: 'block',       label: 'Block',       type: 'text' },
    ],
  },
  {
    title: 'Address Info',
    fields: [
      { key: 'permanent_address',  label: 'Permanent Address', type: 'textarea' },
      { key: 'city',               label: 'City',              type: 'text' },
      { key: 'distance_from_home', label: 'Distance',          type: 'text' },
    ],
  },
  {
    title: 'Parents Info',
    fields: [
      { key: 'parent_name',    label: 'Parent Name',    type: 'text' },
      { key: 'parent_contact', label: 'Contact Number', type: 'text' },
    ],
  },
];

export default function EditStudentModal({ student, onClose, onSave }) {
  const [form,    setForm]    = useState({ ...student });
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await updateStudent({ id: student.id, ...form });
      onSave(res.data.student);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="font-bold text-gray-800 text-lg">Edit Student Details</h2>
            <p className="text-xs text-gray-400 mt-0.5">{student.name} · {student.usn}</p>
          </div>
          <button
            id="close-edit-modal"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <h3 className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-3">
                {section.title}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {section.fields.map(({ key, label, type, options }) => (
                  <div key={key} className={type === 'textarea' ? 'col-span-2' : ''}>
                    <label htmlFor={`edit-${key}`} className="form-label">{label}</label>
                    {type === 'textarea' ? (
                      <textarea
                        id={`edit-${key}`}
                        value={form[key] || ''}
                        onChange={(e) => handleChange(key, e.target.value)}
                        rows={2}
                        className="form-input resize-none"
                      />
                    ) : type === 'select' ? (
                      <select
                        id={`edit-${key}`}
                        value={form[key] || ''}
                        onChange={(e) => handleChange(key, e.target.value)}
                        className="form-input"
                      >
                        <option value="">Select…</option>
                        {options.map((o) => (
                          <option key={o.v} value={o.v}>{o.l}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`edit-${key}`}
                        type={type}
                        value={form[key] || ''}
                        onChange={(e) => handleChange(key, e.target.value)}
                        className="form-input"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-5 border-t border-gray-100 shrink-0">
          <button id="cancel-edit" onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button
            id="save-edit"
            onClick={handleSave}
            disabled={loading}
            className="btn-primary flex-1 disabled:opacity-60"
          >
            {loading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
              : <><Save className="w-4 h-4" /> Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
}
