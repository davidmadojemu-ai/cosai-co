import { z } from "zod";

const verifiedTransaction = z.object({
  id: z.union([z.string().min(1), z.number().int().positive()]),
  reference: z.string().min(1),
  status: z.string(),
  amount: z.number().int().positive(),
  currency: z.string(),
});

export interface ExpectedPayment {
  reference: string;
  amountCents: number;
  currency: "USD";
}

/** Only provider-fetched transactions may be passed to this check. */
export function matchingVerifiedTransaction(input: unknown, expected: ExpectedPayment): string | null {
  const result = verifiedTransaction.safeParse(input);
  if (!result.success) return null;
  const transaction = result.data;
  if (transaction.status !== "success" || transaction.reference !== expected.reference ||
      transaction.amount !== expected.amountCents || transaction.currency !== expected.currency) return null;
  return String(transaction.id);
}