// Merges the Priority Inbox rows of several email accounts into one ranked
// list. Each account's rows are loaded with its own scoping; this only tags,
// filters, sorts and limits them.

import { compareTriage, countByPriority } from "./triage-order";

type MergeableRow = Parameters<typeof compareTriage>[0] & { read: boolean };

/**
 * Counts are merged over every loaded row (before the priority filter and
 * the limit), with an unread/total breakdown per account.
 */
export function mergeTriageRows<T extends MergeableRow>({
  groups,
  minPriority,
  limit,
}: {
  groups: Array<{ account: { id: string; email: string }; rows: T[] }>;
  minPriority: number;
  limit: number;
}) {
  const tagged = groups.flatMap(({ account, rows }) =>
    rows.map((row) => ({
      ...row,
      emailAccountId: account.id,
      accountEmail: account.email,
    })),
  );

  return {
    classifications: tagged
      .filter((row) => row.priority >= minPriority)
      .sort(compareTriage)
      .slice(0, limit),
    counts: countByPriority(tagged),
    accountCounts: groups.map(({ account, rows }) => ({
      emailAccountId: account.id,
      email: account.email,
      total: rows.length,
      unread: rows.filter((row) => !row.read).length,
    })),
  };
}
