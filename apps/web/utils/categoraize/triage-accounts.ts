import { z } from "zod";
import { getConnectedEmailAccounts } from "@/utils/email/connected-accounts";

/** Omitted: every connected account the user owns. Otherwise one of them. */
export const triageAccountQuery = z.object({
  accountId: z.string().trim().min(1).optional(),
});

/**
 * The Priority Inbox's accounts: all of the user's connected accounts, and
 * the ones in scope. Returns null when accountId is not one of the user's
 * accounts, so a client-sent ID is never trusted.
 */
export async function getTriageAccounts({
  userId,
  accountId,
}: {
  userId: string;
  accountId?: string;
}) {
  const accounts = await getConnectedEmailAccounts({ userId });
  if (!accountId) return { accounts, scoped: accounts };

  const account = accounts.find(({ id }) => id === accountId);
  return account ? { accounts, scoped: [account] } : null;
}
