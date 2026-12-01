/**
 * The Priority Inbox lists every account the user owns in one list, so a
 * correction or priority override must be written to the row's own account
 * (the action is bound to it), never to the account the page is open on.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import prisma from "@/utils/__mocks__/prisma";

vi.mock("@/utils/prisma");
vi.mock("@/utils/auth", () => ({
  auth: vi.fn(async () => ({
    user: { id: "user-a", email: "a@example.com" },
  })),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/utils/categoraize/client", async (importActual) => ({
  ...(await importActual<typeof import("@/utils/categoraize/client")>()),
  isCategoraizeEnabled: () => true,
}));
vi.mock("@/utils/categoraize/process-email", () => ({
  reclassifyStoredEmail: vi.fn(async () => undefined),
  classifyAndStoreEmail: vi.fn(),
  previewCategoraizeEmail: vi.fn(),
}));
vi.mock("@/utils/categoraize/label-examples", () => ({
  applyLearnedLabels: vi.fn(async () => ({ moved: 0 })),
}));

import {
  correctCategoraizeCategoryAction,
  setCategoraizeManualPriorityAction,
} from "@/utils/actions/categoraize-classification";

// Both accounts belong to user-a. The page is open on acc-work; the row
// being changed lives in acc-home.
const ACCOUNTS: Record<string, string> = {
  "acc-work": "user-a",
  "acc-home": "user-a",
};
const HOME_ROW = {
  id: "cls-home",
  emailAccountId: "acc-home",
  categoryId: "cat-home-bills",
  fromEmail: "sender@example.com",
  computedPriority: 3,
};
const HOME_CATEGORY = {
  id: "cat-home-travel",
  emailAccountId: "acc-home",
  name: "Travel",
};

describe("Priority Inbox writes from the merged list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.emailAccount.findUnique.mockImplementation((async (args: {
      where: { id: string };
    }) =>
      ACCOUNTS[args.where.id]
        ? {
            email: `${args.where.id}@example.com`,
            account: { userId: ACCOUNTS[args.where.id], provider: "google" },
          }
        : null) as never);
    prisma.categorizeClassification.findFirst.mockImplementation((async (args: {
      where: { id: string; emailAccountId: string };
    }) =>
      args.where.id === HOME_ROW.id &&
      args.where.emailAccountId === HOME_ROW.emailAccountId
        ? HOME_ROW
        : null) as never);
    prisma.categorizeCategory.findFirst.mockImplementation((async (args: {
      where: { id: string; emailAccountId: string };
    }) =>
      args.where.id === HOME_CATEGORY.id &&
      args.where.emailAccountId === HOME_CATEGORY.emailAccountId
        ? HOME_CATEGORY
        : null) as never);
    prisma.$transaction.mockImplementation(((fn: unknown) =>
      typeof fn === "function"
        ? fn(prisma)
        : Promise.all(fn as never[])) as never);
    prisma.$executeRaw.mockResolvedValue(0 as never);
  });

  it("an override bound to the row's account changes only that account", async () => {
    const result = await setCategoraizeManualPriorityAction("acc-home", {
      classificationId: HOME_ROW.id,
      priority: 5,
    });

    expect(result?.serverError).toBeUndefined();
    expect(prisma.categorizeClassification.update).toHaveBeenCalledWith({
      where: { id: HOME_ROW.id },
      data: { manualPriority: 5 },
    });
    expect(prisma.categorizePriorityOverrideLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        emailAccountId: "acc-home",
        classificationId: HOME_ROW.id,
      }),
    });
    expect(JSON.stringify(writes())).not.toContain("acc-work");
  });

  it("a correction bound to the row's account uses that account's label", async () => {
    const result = await correctCategoraizeCategoryAction("acc-home", {
      classificationId: HOME_ROW.id,
      categoryId: HOME_CATEGORY.id,
    });

    expect(result?.serverError).toBeUndefined();
    expect(prisma.categorizeFeedbackEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        emailAccountId: "acc-home",
        toCategoryId: HOME_CATEGORY.id,
      }),
    });
    expect(JSON.stringify(writes())).not.toContain("acc-work");
  });

  it("the page's account cannot change another account's row", async () => {
    const result = await setCategoraizeManualPriorityAction("acc-work", {
      classificationId: HOME_ROW.id,
      priority: 5,
    });

    expect(result?.serverError).toBe("Email not found");
    expect(writes()).toEqual([]);
  });
});

function writes() {
  return [
    ...prisma.categorizeClassification.update.mock.calls,
    ...prisma.categorizeClassification.updateMany.mock.calls,
    ...prisma.categorizePriorityOverrideLog.create.mock.calls,
    ...prisma.categorizeFeedbackEvent.create.mock.calls,
  ];
}
