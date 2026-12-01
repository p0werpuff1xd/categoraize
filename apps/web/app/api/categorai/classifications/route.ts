import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { withEmailAccount } from "@/utils/middleware";
import prisma from "@/utils/prisma";
import { getClassificationStats } from "@/utils/categoraize/classification-stats";
import {
  getTriageAccounts,
  triageAccountQuery,
} from "@/utils/categoraize/triage-accounts";
import { mergeTriageRows } from "@/utils/categoraize/triage-merge";
import { loadTriageRows } from "@/utils/categoraize/triage-rows";

export type CategoraizeClassificationsResponse = Awaited<
  ReturnType<typeof getData>
>;

// The most recent analyzed emails ranked per account before merging.
const ROWS_PER_ACCOUNT = 500;

export const GET = withEmailAccount(
  "categorai/classifications",
  async (request) => {
    const params = request.nextUrl.searchParams;
    const { accountId } = triageAccountQuery.parse({
      accountId: params.get("accountId") ?? undefined,
    });
    const scope = await getTriageAccounts({
      userId: request.auth.userId,
      accountId,
    });
    if (!scope) {
      return NextResponse.json(
        { error: "Email account not found", isKnownError: true },
        { status: 403 },
      );
    }

    const minPriority = Number(params.get("minPriority") ?? 0);
    const limit = Math.min(Math.max(Number(params.get("limit") ?? 50), 1), 200);
    return NextResponse.json(
      await getData({
        ...scope,
        categoryId: params.get("categoryId"),
        categoryName: params.get("categoryName"),
        minPriority: Number.isInteger(minPriority) ? minPriority : 0,
        limit,
      }),
    );
  },
);

async function getData({
  accounts,
  scoped,
  categoryId,
  categoryName,
  minPriority,
  limit,
}: {
  accounts: Array<{ id: string; email: string }>;
  scoped: Array<{ id: string; email: string }>;
  categoryId: string | null;
  categoryName: string | null;
  minPriority: number;
  limit: number;
}) {
  const accountIds = accounts.map(({ id }) => id);
  const scopedIds = scoped.map(({ id }) => id);

  const [categories, calendars, stats] = await Promise.all([
    prisma.categorizeCategory.findMany({
      where: { emailAccountId: { in: accountIds }, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, emailAccountId: true },
    }),
    prisma.calendarConnection.findMany({
      where: { emailAccountId: { in: accountIds }, isConnected: true },
      select: { emailAccountId: true },
      distinct: ["emailAccountId"],
    }),
    getClassificationStats(scopedIds),
  ]);

  const groups = await Promise.all(
    scoped.map(async (account) => {
      const where = categoryWhere({
        categoryId,
        categoryName,
        accountCategories: categories.filter(
          (category) => category.emailAccountId === account.id,
        ),
      });
      const rows = where
        ? await loadTriageRows({
            emailAccountId: account.id,
            where,
            take: ROWS_PER_ACCOUNT,
          })
        : [];
      return { account, rows };
    }),
  );

  const merged = mergeTriageRows({ groups, minPriority, limit });
  const connectedCalendars = new Set(
    calendars.map(({ emailAccountId }) => emailAccountId),
  );

  return {
    ...merged,
    // Every linked account, for the account filter and each row's label
    // picker. Categories stay per account: a label is only ever corrected to
    // a category of the row's own account.
    accounts: accounts.map((account) => ({
      id: account.id,
      email: account.email,
      inScope: scopedIds.includes(account.id),
      calendarConnected: connectedCalendars.has(account.id),
      categories: categories
        .filter((category) => category.emailAccountId === account.id)
        .map(({ id, name }) => ({ id, name })),
    })),
    total: stats.total,
    // Rows beyond each account's 500 most recent are not ranked or counted.
    truncated:
      stats.total > groups.reduce((sum, group) => sum + group.rows.length, 0),
    latestAnalyzedAt: stats.latestAnalyzedAt,
  };
}

/**
 * One account's category filter. A label name matches that account's own
 * categories with the same name, so a filter means the same thing in every
 * account without merging category records. Null: nothing can match.
 */
function categoryWhere({
  categoryId,
  categoryName,
  accountCategories,
}: {
  categoryId: string | null;
  categoryName: string | null;
  accountCategories: Array<{ id: string; name: string }>;
}): Prisma.CategorizeClassificationWhereInput | null {
  if (categoryId === "uncategorized") return { categoryId: null };
  if (categoryId) return { categoryId };
  if (!categoryName) return {};

  const wanted = categoryName.trim().toLowerCase();
  const ids = accountCategories
    .filter(({ name }) => name.trim().toLowerCase() === wanted)
    .map(({ id }) => id);
  return ids.length ? { categoryId: { in: ids } } : null;
}
