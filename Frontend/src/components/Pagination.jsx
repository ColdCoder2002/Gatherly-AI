import { ChevronLeft, ChevronRight } from "lucide-react";

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
      <button className="btn btn-quiet" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft size={18} aria-hidden="true" /> Previous
      </button>
      <span className="text-sm text-muted">Page {page} of {totalPages}</span>
      <button className="btn btn-quiet" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}

export default Pagination;
