import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useClerk } from "@clerk/tanstack-react-start";
import {
  ArrowLeft,
  Database,
  Inbox,
  Loader2,
  LockKeyhole,
  LogOut,
  Search,
  ShieldCheck,
  Upload,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState, type ChangeEvent, type ReactNode } from "react";

import { CosaiLogo } from "@/components/brand/logo";
import { ThemeControl } from "@/components/site/theme-control";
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
import {
  getOwnerContactPage,
  getOwnerDashboard,
  getOwnerWaitlistPage,
  importOwnerCsv,
  type OwnerContactRecord,
  type OwnerWaitlistRecord,
} from "@/lib/admin.functions";

const MAX_CSV_BYTES = 4_000_000;

type ImportReport = {
  fileName: string;
  kind: "waitlist" | "contacts";
  inserted: number;
  duplicates: number;
  invalidRows: number;
};

export function CommandCentreShell() {
  const queryClient = useQueryClient();
  const { signOut } = useClerk();
  const getDashboard = useServerFn(getOwnerDashboard);
  const getWaitlistPage = useServerFn(getOwnerWaitlistPage);
  const getContactPage = useServerFn(getOwnerContactPage);
  const importCsv = useServerFn(importOwnerCsv);
  const [waitlistSearch, setWaitlistSearch] = useState("");
  const [contactSearch, setContactSearch] = useState("");
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const dashboard = useQuery({
    queryKey: ["owner-dashboard"],
    queryFn: () => getDashboard(),
    retry: false,
    staleTime: 30_000,
  });
  const authorized = dashboard.data?.authorized === true;

  const waitlistQuery = useInfiniteQuery({
    queryKey: ["owner-records", "waitlist"],
    queryFn: ({ pageParam }) => getWaitlistPage({ data: { offset: pageParam } }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.reduce((total, page) => total + page.rows.length, 0) : undefined,
    enabled: authorized,
    staleTime: 30_000,
  });

  const contactsQuery = useInfiniteQuery({
    queryKey: ["owner-records", "contacts"],
    queryFn: ({ pageParam }) => getContactPage({ data: { offset: pageParam } }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.reduce((total, page) => total + page.rows.length, 0) : undefined,
    enabled: authorized,
    staleTime: 30_000,
  });

  const importMutation = useMutation({
    mutationFn: ({ kind, csv }: { kind: ImportReport["kind"]; csv: string }) =>
      importCsv({ data: { kind, csv } }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["owner-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["owner-records"] }),
      ]);
    },
  });

  const waitlistRows = useMemo(
    () => waitlistQuery.data?.pages.flatMap((page) => page.rows) ?? [],
    [waitlistQuery.data],
  );
  const contactRows = useMemo(
    () => contactsQuery.data?.pages.flatMap((page) => page.rows) ?? [],
    [contactsQuery.data],
  );
  const filteredWaitlist = useMemo(
    () => filterWaitlist(waitlistRows, waitlistSearch),
    [waitlistRows, waitlistSearch],
  );
  const filteredContacts = useMemo(
    () => filterContacts(contactRows, contactSearch),
    [contactRows, contactSearch],
  );

  const handleCsvUpload = async (
    kind: ImportReport["kind"],
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setImportReport(null);
    setImportError(null);

    if (file.size > MAX_CSV_BYTES) {
      setImportError("Choose a CSV smaller than 4 MB.");
      return;
    }

    try {
      const result = await importMutation.mutateAsync({ kind, csv: await file.text() });
      setImportReport({ fileName: file.name, ...result });
    } catch {
      setImportError("The CSV could not be imported. Check its headers and try again.");
    }
  };

  if (dashboard.isPending) {
    return (
      <StatusPanel title="Checking owner access" description="Verifying the signed-in account." />
    );
  }

  if (dashboard.isError) {
    return (
      <StatusPanel
        title="Owner access could not be checked"
        description="Clerk verification is unavailable right now. Your private records have not been loaded."
      />
    );
  }

  const ownerDashboard = dashboard.data;
  if (!ownerDashboard || !ownerDashboard.authorized) {
    return <OwnerAccessPanel />;
  }

  const waitlistCount = ownerDashboard.waitlistCount;
  const contactCount = ownerDashboard.contactCount;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <CosaiLogo className="h-6 w-auto shrink-0" />
            <span aria-hidden="true" className="h-7 w-px bg-border" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">Owner console</p>
              <p className="truncate text-xs text-muted-foreground">Waitlist and contact records</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeControl />
            <Badge variant="outline" className="hidden gap-1.5 sm:inline-flex">
              <ShieldCheck aria-hidden="true" data-icon="inline-start" /> Verified owner
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                queryClient.clear();
                await signOut({ redirectUrl: "/" });
              }}
            >
              <LogOut data-icon="inline-start" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-8 sm:px-6 sm:py-10">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                COSAi operations
              </p>
              <Badge variant="secondary" className="gap-1.5">
                <Database aria-hidden="true" data-icon="inline-start" /> Neon connected
              </Badge>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Your data, in one place.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Signed in as{" "}
              <span className="font-medium text-foreground">{ownerDashboard.ownerEmail}</span>. Only
              this verified owner account can read or import records.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm" className="w-fit">
            <Link to="/">
              <ArrowLeft data-icon="inline-start" /> Back to public site
            </Link>
          </Button>
        </section>

        <section aria-label="Data totals" className="grid gap-4 sm:grid-cols-2">
          <MetricCard
            icon={Users}
            label="Waitlist signups"
            value={waitlistCount}
            loading={dashboard.isFetching}
          />
          <MetricCard
            icon={Inbox}
            label="Contact messages"
            value={contactCount}
            loading={dashboard.isFetching}
          />
        </section>

        <ImportStatus report={importReport} error={importError} />

        <RecordsSection<OwnerWaitlistRecord>
          title="Waitlist"
          description="Search, review, or import a CSV export. Emails are normalized and duplicate signups are skipped."
          icon={Users}
          kind="waitlist"
          count={waitlistCount}
          rows={filteredWaitlist}
          loadedCount={waitlistRows.length}
          hasMore={waitlistQuery.hasNextPage}
          isLoading={waitlistQuery.isLoading}
          isLoadingMore={waitlistQuery.isFetchingNextPage}
          error={waitlistQuery.isError}
          search={waitlistSearch}
          onSearchChange={setWaitlistSearch}
          onLoadMore={() => void waitlistQuery.fetchNextPage()}
          onCsvChange={(event) => void handleCsvUpload("waitlist", event)}
          isImporting={importMutation.isPending}
          emptyMessage={
            waitlistSearch
              ? "No loaded waitlist records match your search."
              : "No waitlist signups yet."
          }
          renderTable={(rows) => <WaitlistTable rows={rows} />}
        />

        <RecordsSection<OwnerContactRecord>
          title="Contact inbox"
          description="Review messages sent through the public contact form or import a CSV export."
          icon={Inbox}
          kind="contacts"
          count={contactCount}
          rows={filteredContacts}
          loadedCount={contactRows.length}
          hasMore={contactsQuery.hasNextPage}
          isLoading={contactsQuery.isLoading}
          isLoadingMore={contactsQuery.isFetchingNextPage}
          error={contactsQuery.isError}
          search={contactSearch}
          onSearchChange={setContactSearch}
          onLoadMore={() => void contactsQuery.fetchNextPage()}
          onCsvChange={(event) => void handleCsvUpload("contacts", event)}
          isImporting={importMutation.isPending}
          emptyMessage={
            contactSearch ? "No loaded messages match your search." : "No contact messages yet."
          }
          renderTable={(rows) => <ContactTable rows={rows} />}
        />

        <p className="border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
          CSV files are parsed for this import only; they are not saved as uploaded files. Import
          one export at a time, up to 5,000 rows per file.
        </p>
      </div>
    </div>
  );
}

function filterWaitlist(rows: OwnerWaitlistRecord[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return rows;
  return rows.filter((row) =>
    [row.email, row.fullName, row.source].some((value) => value.toLowerCase().includes(normalized)),
  );
}

function filterContacts(rows: OwnerContactRecord[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return rows;
  return rows.filter((row) =>
    [row.name, row.email, row.message].some((value) => value.toLowerCase().includes(normalized)),
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  loading,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  loading: boolean;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums">
            {loading ? (
              <span role="status" className="inline-flex items-center gap-2 text-muted-foreground">
                <Loader2 aria-hidden="true" className="animate-spin" />
                <span className="sr-only">Loading total</span>
              </span>
            ) : (
              value.toLocaleString()
            )}
          </p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-foreground">
          <Icon aria-hidden="true" />
        </span>
      </CardContent>
    </Card>
  );
}

function ImportStatus({ report, error }: { report: ImportReport | null; error: string | null }) {
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
      >
        {error}
      </p>
    );
  }

  if (!report) return null;

  const label = report.kind === "waitlist" ? "waitlist entries" : "contact messages";
  return (
    <p role="status" className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">
      {report.fileName}: imported {report.inserted.toLocaleString()} {label}; skipped{" "}
      {report.duplicates.toLocaleString()} duplicates and {report.invalidRows.toLocaleString()}{" "}
      invalid rows.
    </p>
  );
}

function RecordsSection<T extends { id: string }>({
  title,
  description,
  icon: Icon,
  kind,
  count,
  rows,
  loadedCount,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  search,
  onSearchChange,
  onLoadMore,
  onCsvChange,
  isImporting,
  emptyMessage,
  renderTable,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  kind: ImportReport["kind"];
  count: number;
  rows: T[];
  loadedCount: number;
  hasMore: boolean | undefined;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onLoadMore: () => void;
  onCsvChange: (event: ChangeEvent<HTMLInputElement>) => void;
  isImporting: boolean;
  emptyMessage: string;
  renderTable: (rows: T[]) => ReactNode;
}) {
  const inputId = `csv-import-${kind}`;

  return (
    <section aria-labelledby={`${kind}-heading`}>
      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-secondary">
              <Icon aria-hidden="true" />
            </span>
            <div>
              <CardTitle id={`${kind}-heading`}>{title}</CardTitle>
              <CardDescription className="mt-1 max-w-2xl">{description}</CardDescription>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <input
              id={inputId}
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              aria-label={`Import ${title} CSV`}
              disabled={isImporting}
              onChange={onCsvChange}
            />
            <Button asChild variant="outline" size="sm" disabled={isImporting}>
              <label htmlFor={inputId} className="cursor-pointer">
                {isImporting ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : (
                  <Upload data-icon="inline-start" />
                )}
                Import CSV
              </label>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Search {title}</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={`${kind}-search`}
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={`Search ${title.toLowerCase()}`}
                className="pl-9"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Showing {Math.min(loadedCount, count).toLocaleString()} of {count.toLocaleString()}
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              Could not load these records. Refresh the page and try again.
            </p>
          ) : isLoading ? (
            <p role="status" className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 aria-hidden="true" className="animate-spin" /> Loading records…
            </p>
          ) : rows.length > 0 ? (
            renderTable(rows)
          ) : (
            <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </p>
          )}

          {hasMore && !error && (
            <div className="flex justify-center">
              <Button variant="outline" size="sm" disabled={isLoadingMore} onClick={onLoadMore}>
                {isLoadingMore && <Loader2 className="animate-spin" data-icon="inline-start" />}
                Load older records
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function WaitlistTable({ rows }: { rows: OwnerWaitlistRecord[] }) {
  return (
    <Table aria-label="Waitlist signups">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Source</TableHead>
          <TableHead>Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="font-medium">{row.fullName || "—"}</TableCell>
            <TableCell>
              <a className="underline-offset-4 hover:underline" href={`mailto:${row.email}`}>
                {row.email}
              </a>
            </TableCell>
            <TableCell>{row.source}</TableCell>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatDate(row.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ContactTable({ rows }: { rows: OwnerContactRecord[] }) {
  return (
    <Table aria-label="Contact messages">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Message</TableHead>
          <TableHead>Received</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="whitespace-nowrap font-medium">{row.name}</TableCell>
            <TableCell>
              <a className="underline-offset-4 hover:underline" href={`mailto:${row.email}`}>
                {row.email}
              </a>
            </TableCell>
            <TableCell className="min-w-64 max-w-lg">
              <details>
                <summary className="cursor-pointer text-sm">Read message</summary>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {row.message}
                </p>
              </details>
            </TableCell>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatDate(row.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function OwnerAccessPanel() {
  const queryClient = useQueryClient();
  const { signOut } = useClerk();

  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 py-12 text-foreground">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <Badge variant="outline" className="w-fit gap-2">
            <LockKeyhole aria-hidden="true" data-icon="inline-start" /> Private owner area
          </Badge>
          <CardTitle className="mt-3 font-display text-2xl">Owner access required</CardTitle>
          <CardDescription>
            Sign in with the verified owner email. No waitlist or contact records were loaded for
            this account.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button asChild className="w-full sm:w-auto">
            <Link to="/sign-in">Continue to owner sign-in</Link>
          </Button>
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={async () => {
              queryClient.clear();
              await signOut({ redirectUrl: "/" });
            }}
          >
            <LogOut data-icon="inline-start" /> Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusPanel({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 py-12 text-foreground">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <Badge variant="outline" className="w-fit gap-2">
            <LockKeyhole aria-hidden="true" data-icon="inline-start" /> Owner console
          </Badge>
          <CardTitle className="mt-3 font-display text-2xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link to="/">Return to the public site</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}
