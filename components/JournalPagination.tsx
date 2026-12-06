import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";


interface JournalPaginationProps {
  currentPage: number;
  totalPages: number;
  queryParams: URLSearchParams;
  basePath?: string;
}

export default function JournalPagination({
  currentPage,
  totalPages,
  queryParams,
  basePath = "/journal",
}: JournalPaginationProps) {
  if (totalPages <= 1) return null;

  const createPageUrl = (page: number) => {
    const params = new URLSearchParams(queryParams.toString());
    params.set("page", page.toString());
    return `${basePath}?${params.toString()}`;
  };

  const disabled = buttonClasses({ variant: "secondary", className: "pointer-events-none opacity-40" });
  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-between gap-4 border-t border-border pt-8">
      {currentPage > 1 ? (
        <Link href={createPageUrl(currentPage - 1)} className={buttonClasses({ variant: "secondary" })}>
          ← Newer
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>← Newer</span>
      )}
      <p className="font-mono text-label uppercase text-muted">
        Page {currentPage} of {totalPages}
      </p>
      {currentPage < totalPages ? (
        <Link href={createPageUrl(currentPage + 1)} className={buttonClasses({ variant: "secondary" })}>
          Older →
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>Older →</span>
      )}
    </nav>
  );
}
