import { useState, useRef } from 'react';
import { X, Upload, FileSpreadsheet, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { uploadExcel } from '../api/index.js';

export default function ExcelUploadModal({ onClose, onSuccess }) {
  const [file,     setFile]     = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null); // { inserted, updated, errors, message }
  const inputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await uploadExcel(file);
      setResult(res.data);
      if (res.data.success) {
        setTimeout(() => onSuccess(), 1800);
      }
    } catch (err) {
      setResult({ success: false, message: err.response?.data?.error || 'Upload failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-primary-100 text-primary-600 rounded-xl">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-bold text-gray-800">Upload Student Excel</h2>
              <p className="text-xs text-gray-400 mt-0.5">Supports .xlsx, .xls, .csv — max ~700 rows</p>
            </div>
          </div>
          <button
            id="close-upload-modal"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
                        transition-all duration-200
                        ${dragging ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-primary-400 hover:bg-primary-50/50'}`}
          >
            <input
              ref={inputRef}
              id="excel-file-input"
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file ? (
              <div className="flex flex-col items-center gap-2">
                <FileSpreadsheet className="w-10 h-10 text-primary-500" />
                <p className="font-semibold text-primary-700">{file.name}</p>
                <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <Upload className="w-10 h-10" />
                <p className="font-semibold text-gray-600">Drag & drop your Excel file here</p>
                <p className="text-xs">or click to browse</p>
              </div>
            )}
          </div>

          {/* Column format hint */}
          <div className="bg-primary-50 rounded-xl p-4 text-xs text-primary-700">
            <p className="font-bold mb-1">Expected column headers (row 1):</p>
            <p className="font-mono leading-relaxed text-primary-600">
              USN | Name | Email | Phone | Branch | Year | Room Number | Floor | Block | Permanent Address | City | Distance | Parent Name | Parent Contact
            </p>
          </div>

          {/* Result banner */}
          {result && (
            <div className={`flex items-start gap-3 p-4 rounded-xl text-sm
                            ${result.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {result.success
                ? <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
              <div>
                <p className="font-semibold">{result.message}</p>
                {result.errors?.length > 0 && (
                  <ul className="mt-2 space-y-0.5 text-xs">
                    {result.errors.slice(0, 5).map((e, i) => <li key={i}>• {e}</li>)}
                    {result.errors.length > 5 && <li>…and {result.errors.length - 5} more</li>}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              id="cancel-upload"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              id="submit-upload"
              onClick={handleSubmit}
              disabled={!file || loading}
              className="btn-primary flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</>
                : <><Upload className="w-4 h-4" /> Upload & Import</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
