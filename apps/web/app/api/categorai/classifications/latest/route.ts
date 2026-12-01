import { NextResponse } from "next/server";
import { getClassificationStats } from "@/utils/categoraize/classification-stats";
import {
  getTriageAccounts,
  triageAccountQuery,
} from "@/utils/categoraize/triage-accounts";
import { withEmailAccount } from "@/utils/middleware";

export type CategoraizeLatestResponse = Awaited<
  ReturnType<typeof getClassificationStats>
>;

// Same account scope as the Priority Inbox list, so the new-mail pill
// compares like with like.
export const GET = withEmailAccount(
  "categorai/classifications/latest",
  async (request) => {
    const { accountId } = triageAccountQuery.parse({
      accountId: request.nextUrl.searchParams.get("accountId") ?? undefined,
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
    return NextResponse.json(
      await getClassificationStats(scope.scoped.map(({ id }) => id)),
    );
  },
);
