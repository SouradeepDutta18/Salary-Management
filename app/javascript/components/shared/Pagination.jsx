export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total_pages <= 1) return null;

  const { current_page, total_pages, total_count, per_page } = meta;
  const from = (current_page - 1) * per_page + 1;
  const to   = Math.min(current_page * per_page, total_count);

  return (
    <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
      <p className="text-sm text-gray-600">
        Showing <span className="font-medium">{from}–{to}</span> of{' '}
        <span className="font-medium">{total_count.toLocaleString()}</span> employees
      </p>
      <div className="flex gap-1">
        <button
          disabled={current_page === 1}
          onClick={() => onPageChange(current_page - 1)}
          className="rounded px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
        >
          Previous
        </button>
        {Array.from({ length: Math.min(total_pages, 7) }, (_, i) => {
          const page = i + 1;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`rounded px-3 py-1 text-sm font-medium transition-colors ${
                page === current_page
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {page}
            </button>
          );
        })}
        {total_pages > 7 && current_page < total_pages && (
          <>
            <span className="px-2 text-gray-400">…</span>
            <button
              onClick={() => onPageChange(total_pages)}
              className="rounded px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
            >
              {total_pages}
            </button>
          </>
        )}
        <button
          disabled={current_page === total_pages}
          onClick={() => onPageChange(current_page + 1)}
          className="rounded px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}
