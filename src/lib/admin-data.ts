export type DataSource<T> =
  | { status: "ready"; data: T }
  | { status: "not_configured" | "integration_required" | "error"; message: string };

export type AdminRecord = { id: string; name: string; email: string; createdAt: string; message?: string };
export type DailyRegistrations = { day: string; count: number };
export type RegistrationData = { count: number; records: AdminRecord[]; daily: DailyRegistrations[] };
export type AdminLiveData = {
  checkedAt: string;
  waitlist: DataSource<RegistrationData>;
  contacts: DataSource<RegistrationData>;
  users: DataSource<RegistrationData>;
  billing: DataSource<never>;
  usage: DataSource<never>;
  monitoring: DataSource<never>;
};

export function registrationDays(dates: string[], now: Date): DailyRegistrations[] {
  const counts = new Map<string, number>();
  for (const value of dates) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) continue;
    const day = date.toISOString().slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() - 29 + index);
    const day = date.toISOString().slice(0, 10);
    return { day, count: counts.get(day) ?? 0 };
  });
}

export function recentAdminActivity(data: AdminLiveData) {
  return (["waitlist", "contacts", "users"] as const).flatMap((kind) => {
    const source = data[kind];
    if (source.status !== "ready") return [];
    return source.data.records.map((record) => ({ ...record, kind }));
  }).filter((record) => !Number.isNaN(Date.parse(record.createdAt)))
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)).slice(0, 20);
}
