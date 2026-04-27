import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  const left  = Math.max(1, page - delta);
  const right = Math.min(totalPages, page + delta);

  if (left > 1)          { pages.push(1); if (left > 2) pages.push('…'); }
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < totalPages){ if (right < totalPages - 1) pages.push('…'); pages.push(totalPages); }

  return (
    <div className="flex items-center justify-between mt-4 px-1">
      <p className="text-xs text-gray-400 font-medium">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <button
          id="page-prev"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="p-2 rounded-lg border border-gray-200 hover:bg-primary-50 disabled:opacity-40
                     disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>

        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="px-2 text-gray-400 text-sm">…</span>
          ) : (
            <button
              key={p}
              id={`page-${p}`}
              onClick={() => onPageChange(p)}
              className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors
                ${p === page
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'border border-gray-200 text-gray-600 hover:bg-primary-50'}`}
            >
              {p}
            </button>
          )
        )}

        <button
          id="page-next"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="p-2 rounded-lg border border-gray-200 hover:bg-primary-50 disabled:opacity-40
                     disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </button>
      </div>
    </div>
  );
}
