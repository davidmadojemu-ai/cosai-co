import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type OwnerWaitlistRecord = {
  id: string;
  email: string;
  fullName: string;
  source: string;
  createdAt: string;
};

export type OwnerContactRecord = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export type OwnerRecordPage<T> = {
  rows: T[];
  hasMore: boolean;
};

const offsetSchema = z.object({
  offset: z.number().int().min(0).max(100_000).default(0),
});

const csvImportSchema = z.object({
  kind: z.enum(["waitlist", "contacts"]),
  csv: z.string().min(1).max(4_000_000),
});

export const getOwnerDashboard = createServerFn({ method: "GET" }).handler(async () => {
  const { getVerifiedOwnerSession } = await import("./owner.server");
  const owner = await getVerifiedOwnerSession();
  if (!owner) return { authorized: false } as const;

  const { readOwnerDashboard } = await import("./admin.server");
  return {
    authorized: true,
    ownerEmail: owner.email,
    ...(await readOwnerDashboard()),
  } as const;
});

export const getOwnerWaitlistPage = createServerFn({ method: "GET" })
  .validator((data: unknown) => offsetSchema.parse(data))
  .handler(async ({ data }) => {
    const { requireVerifiedOwner } = await import("./owner.server");
    await requireVerifiedOwner();

    const { readOwnerWaitlistPage } = await import("./admin.server");
    return readOwnerWaitlistPage(data.offset);
  });

export const getOwnerContactPage = createServerFn({ method: "GET" })
  .validator((data: unknown) => offsetSchema.parse(data))
  .handler(async ({ data }) => {
    const { requireVerifiedOwner } = await import("./owner.server");
    await requireVerifiedOwner();

    const { readOwnerContactPage } = await import("./admin.server");
    return readOwnerContactPage(data.offset);
  });

export const importOwnerCsv = createServerFn({ method: "POST" })
  .validator((data: unknown) => csvImportSchema.parse(data))
  .handler(async ({ data }) => {
    const { requireVerifiedOwner } = await import("./owner.server");
    await requireVerifiedOwner();

    const { importOwnerCsvData } = await import("./admin.server");
    return importOwnerCsvData(data.kind, data.csv);
  });
