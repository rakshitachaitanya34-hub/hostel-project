import { useState, useEffect, useCallback } from 'react';
import { Search, Upload, Users, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar.jsx';
import StudentTable from '../components/StudentTable.jsx';
import Pagination from '../components/Pagination.jsx';
import ExcelUploadModal from '../components/ExcelUploadModal.jsx';
import StatCard from '../components/StatCard.jsx';
import { getStudents } from '../api/index.js';

export default function Dashboard() {
  const [students,     setStudents]     = useState([]);
  const [total,        setTotal]        = useState(0);
  const [page,         setPage]         = useState(1);
  const [totalPages,   setTotalPages]   = useState(1);
  const [search,       setSearch]       = useState('');
  const [debouncedQ,   setDebouncedQ]   = useState('');
  const [loading,      setLoading]      = useState(true);
  const [showUpload,   setShowUpload]   = useState(false);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(search); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getStudents(page, debouncedQ);
      setStudents(res.data.students);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch {
      toast.error('Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQ]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  return (
    <div className="flex h-screen overflow-hidden bg-primary-50">
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* ── Top bar ── */}
        <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center gap-4 shrink-0">
          <div className="flex-1">
            <p className="text-xs font-semibold text-primary-500 uppercase tracking-wider">Admin Portal</p>
            <h1 className="text-2xl font-bold text-gray-800">Student Records</h1>
          </div>

          {/* Search bar */}
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="search-students"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, USN, branch…"
              className="form-input pl-9"
            />
          </div>

          <button
            id="refresh-btn"
            onClick={fetchStudents}
            title="Refresh"
            className="p-2.5 rounded-xl border border-gray-200 hover:bg-primary-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>

          <button
            id="upload-excel-btn"
            onClick={() => setShowUpload(true)}
            className="btn-primary"
          >
            <Upload className="w-4 h-4" />
            Upload Excel
          </button>
        </header>

        {/* ── Stat cards ── */}
        <div className="px-8 pt-6 pb-2 grid grid-cols-3 gap-4 shrink-0">
          <StatCard icon={<Users className="w-5 h-5" />} label="Total Students" value={total} color="purple" />
          <StatCard icon={<Users className="w-5 h-5" />} label="Showing" value={students.length} color="indigo" />
          <StatCard icon={<Users className="w-5 h-5" />} label="Pages" value={totalPages} color="violet" />
        </div>

        {/* ── Table area ── */}
        <div className="flex-1 overflow-auto px-8 pb-4">
          <div className="card p-0 overflow-hidden mt-4">
            {loading ? (
              <div className="flex items-center justify-center py-24">
                <span className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
              </div>
            ) : students.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                <Users className="w-12 h-12 mb-3 opacity-30" />
                <p className="font-medium">No students found</p>
                <p className="text-sm mt-1">Try a different search term or upload an Excel file.</p>
              </div>
            ) : (
              <StudentTable students={students} />
            )}
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </main>

      {showUpload && (
        <ExcelUploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={() => { setShowUpload(false); fetchStudents(); }}
        />
      )}
    </div>
  );
}
