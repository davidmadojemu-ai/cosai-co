import { useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function AdminPageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  action,
  children,
  className = "",
  contentClassName = "",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <Card className={`border-border/80 bg-card/80 shadow-none ${className}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 p-5 sm:p-6">
        <div className="min-w-0">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {description ? (
            <CardDescription className="mt-1 text-xs leading-5">{description}</CardDescription>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </CardHeader>
      <CardContent className={`px-5 pb-5 sm:px-6 sm:pb-6 ${contentClassName}`}>
        {children}
      </CardContent>
    </Card>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const style = /active|completed|paid|operational|joined|enabled|healthy|queued/iu.test(status)
    ? "border-glacier/30 bg-glacier/10 text-glacier"
    : /processing|pending|waiting|invited|draft|degraded|paused/iu.test(status)
      ? "border-signal/30 bg-signal/10 text-signal"
      : /failed|suspended|refunded|offline|disabled/iu.test(status)
        ? "border-orange/30 bg-orange/10 text-orange"
        : "border-border bg-muted text-muted-foreground";

  return (
    <Badge variant="outline" className={`whitespace-nowrap ${style}`}>
      {status}
    </Badge>
  );
}

export type AdminTableColumn<T> = {
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
};

export function AdminDataTable<T>({
  rows,
  columns,
  getSearchText,
  label,
  emptyMessage,
  globalSearch = "",
  pageSize = 6,
}: {
  rows: T[];
  columns: AdminTableColumn<T>[];
  getSearchText: (row: T) => string;
  label: string;
  emptyMessage: string;
  globalSearch?: string;
  pageSize?: number;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const effectiveQuery = query.trim() || globalSearch.trim();
  const filteredRows = useMemo(() => {
    const normalized = effectiveQuery.toLowerCase();
    if (!normalized) return rows;
    return rows.filter((row) => getSearchText(row).toLowerCase().includes(normalized));
  }, [effectiveQuery, getSearchText, rows]);
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search {label}</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder={`Search ${label.toLowerCase()}`}
            className="h-10 pl-9"
          />
        </label>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {filteredRows.length === rows.length
            ? `${rows.length} sample records`
            : `${filteredRows.length} of ${rows.length} sample records`}
        </p>
      </div>

      {visibleRows.length ? (
        <Table aria-label={label}>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.label}
                  className={`h-10 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.12em] ${column.className ?? ""}`}
                >
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((row, rowIndex) => (
              <TableRow
                key={getSearchText(row).slice(0, 40) + rowIndex}
                className="border-border/70"
              >
                {columns.map((column) => (
                  <TableCell key={column.label} className={`py-3.5 ${column.className ?? ""}`}>
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      )}

      {filteredRows.length > pageSize ? (
        <div className="flex items-center justify-between border-t border-border/70 pt-3">
          <p className="text-xs text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}
              aria-label="Previous page"
            >
              <ArrowLeft data-icon="inline-start" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}
              aria-label="Next page"
            >
              Next
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function CountLabel({ count, children }: { count: number; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
      <span className="font-mono tabular-nums text-foreground">{count.toLocaleString()}</span>
      {children}
    </span>
  );
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
