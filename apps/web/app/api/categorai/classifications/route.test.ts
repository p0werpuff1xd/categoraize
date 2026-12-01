import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import prisma from "@/utils/__mocks__/prisma";
import { EMAIL_ACCOUNT_HEADER } from "@/utils/config";

vi.mock("@/utils/prisma");
vi.mock("@/utils/auth", () => ({
  auth: vi.fn(async () => ({
    user: { id: "user-a", email: "a@example.com" },
  })),
}));
vi.mock("@/utils/redis/account-validation", () => ({
  getEmailAccount: vi.fn(
    async ({
      userId,
      emailAccountId,
    }: {
      userId: string;
      emailAccountId: string;
    }) =>
      OWNERS[emailAccountId] === userId
        ? `${emailAccountId}@example.com`
        : null,
  ),
}));

import { GET } from "./route";

// user-a has two linked accounts; acc-b belongs to someone else.
const OWNERS: Record<string, string> = {
  "acc-a": "user-a",
  "acc-a2": "user-a",
  "acc-b": "user-b",
};

const ROWS = [
  classification("a-1", "acc-a", 3, "2026-11-20T09:00:00Z"),
  classification("a2-1", "acc-a2", 5, "2026-11-19T09:00:00Z"),
  classification("b-1", "acc-b", 5, "2026-11-21T09:00:00Z"),
];

const ctx = { params: Promise.resolve({}) };

describe("GET /api/categorai/classifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.emailAccount.findMany.mockImplementation((async (args: {
      where: { userId: string; id?: string };
    }) =>
      Object.entries(OWNERS)
        .filter(
          ([id, owner]) =>
            owner === args.where.userId &&
            (!args.where.id || args.where.id === id),
        )
        .map(([id]) => ({
          id,
          email: `${id}@example.com`,
          name: null,
          image: null,
          account: { provider: "google" },
        }))) as never);
    prisma.categorizeClassification.findMany.mockImplementation((async (args: {
      where: { emailAccountId: string };
    }) =>
      ROWS.filter(
        (row) => row.emailAccountId === args.where.emailAccountId,
      )) as never);
    prisma.categorizeClassification.aggregate.mockResolvedValue({
      _count: { _all: 1 },
      _max: { createdAt: new Date("2026-11-21T09:00:00Z") },
    } as never);
    prisma.categorizeCategory.findMany.mockResolvedValue([]);
    prisma.calendarConnection.findMany.mockResolvedValue([]);
    prisma.emailMessage.findMany.mockResolvedValue([]);
    prisma.categorizeContact.findMany.mockResolvedValue([]);
    prisma.$transaction.mockImplementation(((fn: unknown) =>
      typeof fn === "function"
        ? fn(prisma)
        : Promise.all(fn as never[])) as never);
    prisma.$executeRaw.mockResolvedValue(0 as never);
  });

  it("rejects an account ID the user does not own and reads no classifications", async () => {
    const response = await GET(
      request("acc-a", "?accountId=acc-b"),
      ctx as never,
    );

    expect(response.status).toBe(403);
    expect(prisma.categorizeClassification.findMany).not.toHaveBeenCalled();
    expect(prisma.categorizeCategory.findMany).not.toHaveBeenCalled();
  });

  it("returns only that account's rows when filtered to one account", async () => {
    const response = await GET(
      request("acc-a", "?accountId=acc-a2"),
      ctx as never,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.classifications.map((row: { id: string }) => row.id)).toEqual([
      "a2-1",
    ]);
    const queried = prisma.categorizeClassification.findMany.mock.calls.map(
      ([args]) =>
        (args as { where: { emailAccountId: string } }).where.emailAccountId,
    );
    expect(queried).toEqual(["acc-a2"]);
  });

  it("merges every account the user owns by default, and never another user's", async () => {
    const response = await GET(request("acc-a"), ctx as never);
    const body = await response.json();

    expect(
      body.classifications.map((row: { id: string; accountEmail: string }) => [
        row.id,
        row.accountEmail,
      ]),
    ).toEqual([
      ["a2-1", "acc-a2@example.com"],
      ["a-1", "acc-a@example.com"],
    ]);
    expect(
      JSON.stringify(prisma.categorizeClassification.findMany.mock.calls),
    ).not.toContain("acc-b");
  });
});

function request(emailAccountId: string, query = "") {
  return new NextRequest(
    `http://localhost/api/categorai/classifications${query}`,
    {
      headers: { [EMAIL_ACCOUNT_HEADER]: emailAccountId },
    },
  );
}

function classification(
  id: string,
  emailAccountId: string,
  computedPriority: number,
  receivedAt: string,
) {
  return {
    id,
    emailAccountId,
    emailAccount: { email: `${emailAccountId}@example.com` },
    threadId: `t-${id}`,
    messageId: `m-${id}`,
    subject: "Subject",
    fromEmail: null,
    fromName: null,
    snippet: "",
    bodyText: null,
    receivedAt: new Date(receivedAt),
    categoryId: null,
    categoryName: null,
    confidence: 0,
    rankedCategories: [],
    suggestedLabel: null,
    computedPriority,
    manualPriority: null,
    priorityFactors: null,
    deadlineAt: null,
    detectedLang: "en",
    senderRegister: null,
    isReviewedByUser: false,
    piiMaskedCount: 0,
    _count: { feedbackEvents: 0 },
    spans: [],
  };
}
