import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Home, MapPin, Phone,
  Edit2, Check, X, Camera, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getStudent, updateStudent, uploadPhoto } from '../api/index.js';
import Sidebar from '../components/Sidebar.jsx';
import EditStudentModal from '../components/EditStudentModal.jsx';

function InfoCard({ icon, title, fields, data }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <span className="p-2 bg-primary-100 text-primary-600 rounded-lg">{icon}</span>
        <h3 className="font-semibold text-gray-700">{title}</h3>
      </div>
      <dl className="space-y-3">
        {fields.map(({ label, key }) => (
          <div key={key} className="flex justify-between items-start gap-4">
            <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wide shrink-0 w-36">{label}</dt>
            <dd className="text-sm text-gray-700 font-medium text-right break-words">
              {data[key] || <span className="text-gray-300 italic">—</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function StudentDetail() {
  const { id }           = useParams();
  const navigate         = useNavigate();
  const [student,  setStudent]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [uploading,setUploading]= useState(false);

  useEffect(() => {
    getStudent(id)
      .then((r) => setStudent(r.data))
      .catch(() => toast.error('Student not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = (updated) => {
    setStudent(updated);
    setShowEdit(false);
    toast.success('Student details updated!');
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadPhoto(id, file);
      setStudent((prev) => ({ ...prev, photo: res.data.photo }));
      toast.success('Photo updated!');
    } catch {
      toast.error('Failed to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </main>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center flex-col gap-4">
          <p className="text-gray-500">Student not found.</p>
          <button className="btn-primary" onClick={() => navigate('/')}>Back to Dashboard</button>
        </main>
      </div>
    );
  }

  const yearLabel = { 1:'1st Year', 2:'2nd Year', 3:'3rd Year', 4:'4th Year' };

  return (
    <div className="flex h-screen overflow-hidden bg-primary-50">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {/* ── Header ── */}
        <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center gap-4 sticky top-0 z-10">
          <button
            id="back-btn"
            onClick={() => navigate('/')}
            className="p-2 rounded-xl hover:bg-primary-50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <p className="text-xs font-semibold text-primary-500 uppercase tracking-wider">Student Info</p>
            <h1 className="text-2xl font-bold text-gray-800">{student.name}</h1>
          </div>
          <button
            id="edit-student-btn"
            onClick={() => setShowEdit(true)}
            className="btn-primary"
          >
            <Edit2 className="w-4 h-4" />
            Edit Details
          </button>
        </div>

        <div className="px-8 py-6 fade-in">
          {/* ── Hero strip ── */}
          <div className="card flex items-center gap-6 mb-6">
            {/* Photo */}
            <div className="relative shrink-0">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-primary-100 flex items-center justify-center shadow-md">
                {student.photo ? (
                  <img
                    src={`/${student.photo}`}
                    alt={student.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-primary-400" />
                )}
              </div>
              <label
                htmlFor="photo-upload"
                className="absolute -bottom-2 -right-2 p-1.5 bg-primary-600 text-white rounded-lg
                           cursor-pointer hover:bg-primary-700 transition-colors shadow"
                title="Change photo"
              >
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
              </label>
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </div>

            {/* Quick info */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="form-label">USN</p>
                <p className="font-mono font-bold text-primary-700 text-sm">{student.usn}</p>
              </div>
              <div>
                <p className="form-label">Branch</p>
                <p className="font-semibold text-gray-700">{student.branch || '—'}</p>
              </div>
              <div>
                <p className="form-label">Year</p>
                <span className="badge badge-purple">{yearLabel[student.year] || student.year || '—'}</span>
              </div>
              <div>
                <p className="form-label">Block / Room</p>
                <p className="font-semibold text-gray-700">
                  {student.block && student.room_number
                    ? `Block ${student.block} – Room ${student.room_number}`
                    : student.room_number || student.block || '—'}
                </p>
              </div>
            </div>
          </div>

          {/* ── Info cards grid ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InfoCard
              icon={<User className="w-4 h-4" />}
              title="Personal Info"
              data={student}
              fields={[
                { label: 'Full Name', key: 'name' },
                { label: 'USN / ID',  key: 'usn' },
                { label: 'Email',     key: 'email' },
                { label: 'Phone',     key: 'phone' },
              ]}
            />
            <InfoCard
              icon={<Home className="w-4 h-4" />}
              title="Hostel Info"
              data={student}
              fields={[
                { label: 'Room Number', key: 'room_number' },
                { label: 'Floor',       key: 'floor' },
                { label: 'Block',       key: 'block' },
              ]}
            />
            <InfoCard
              icon={<MapPin className="w-4 h-4" />}
              title="Address Info"
              data={student}
              fields={[
                { label: 'Permanent Address', key: 'permanent_address' },
                { label: 'City',              key: 'city' },
                { label: 'Distance',          key: 'distance_from_home' },
              ]}
            />
            <InfoCard
              icon={<Phone className="w-4 h-4" />}
              title="Parents Info"
              data={student}
              fields={[
                { label: 'Parent Name',    key: 'parent_name' },
                { label: 'Contact Number', key: 'parent_contact' },
              ]}
            />
          </div>
        </div>
      </main>

      {showEdit && (
        <EditStudentModal
          student={student}
          onClose={() => setShowEdit(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
