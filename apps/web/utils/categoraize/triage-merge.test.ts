import { describe, expect, it } from "vitest";
import { mergeTriageRows } from "./triage-merge";

const work = { id: "acc-work", email: "work@example.com" };
const home = { id: "acc-home", email: "home@example.com" };

const row = (
  id: string,
  emailAccountId: string,
  priority: number,
  receivedAt: string,
  deadlineAt: string | null = null,
  read = false,
) => ({ id, emailAccountId, priority, receivedAt, deadlineAt, read });

describe("mergeTriageRows", () => {
  it("ranks both accounts as one list: priority, then deadline, then newest", () => {
    const { classifications } = mergeTriageRows({
      groups: [
        {
          account: work,
          rows: [
            row(
              "w-p4-late",
              work.id,
              4,
              "2026-11-20T09:00:00Z",
              "2026-11-25T09:00:00Z",
            ),
            row("w-p3-new", work.id, 3, "2026-11-22T09:00:00Z"),
            row("w-p5", work.id, 5, "2026-11-10T09:00:00Z"),
          ],
        },
        {
          account: home,
          rows: [
            row(
              "h-p4-soon",
              home.id,
              4,
              "2026-11-19T09:00:00Z",
              "2026-11-21T09:00:00Z",
            ),
            row("h-p3-old", home.id, 3, "2026-11-18T09:00:00Z"),
            row("h-p4-none", home.id, 4, "2026-11-23T09:00:00Z"),
          ],
        },
      ],
      minPriority: 0,
      limit: 50,
    });

    expect(classifications.map((email) => email.id)).toEqual([
      "w-p5",
      "h-p4-soon",
      "w-p4-late",
      "h-p4-none",
      "w-p3-new",
      "h-p3-old",
    ]);
  });

  it("applies the limit to the merged list, not to each account", () => {
    const { classifications } = mergeTriageRows({
      groups: [
        {
          account: work,
          rows: [
            row("w1", work.id, 5, "2026-11-20T09:00:00Z"),
            row("w2", work.id, 5, "2026-11-19T09:00:00Z"),
            row("w3", work.id, 5, "2026-11-18T09:00:00Z"),
          ],
        },
        {
          account: home,
          rows: [
            row("h1", home.id, 2, "2026-11-20T09:00:00Z"),
            row("h2", home.id, 1, "2026-11-19T09:00:00Z"),
          ],
        },
      ],
      minPriority: 0,
      limit: 4,
    });

    expect(classifications.map((email) => email.id)).toEqual([
      "w1",
      "w2",
      "w3",
      "h1",
    ]);
  });

  it("tags every row with its own account and keeps the minimum priority", () => {
    const { classifications } = mergeTriageRows({
      groups: [
        { account: work, rows: [row("w", work.id, 4, "2026-11-20T09:00:00Z")] },
        { account: home, rows: [row("h", home.id, 2, "2026-11-20T09:00:00Z")] },
      ],
      minPriority: 3,
      limit: 50,
    });

    expect(classifications).toEqual([
      expect.objectContaining({
        id: "w",
        emailAccountId: work.id,
        accountEmail: work.email,
      }),
    ]);
  });

  it("counts every loaded row across accounts and breaks them down per account", () => {
    const { counts, accountCounts } = mergeTriageRows({
      groups: [
        {
          account: work,
          rows: [
            row("w1", work.id, 5, "2026-11-20T09:00:00Z"),
            row("w2", work.id, 5, "2026-11-19T09:00:00Z", null, true),
          ],
        },
        {
          account: home,
          rows: [row("h1", home.id, 5, "2026-11-20T09:00:00Z")],
        },
      ],
      minPriority: 0,
      limit: 1,
    });

    expect(counts.find((count) => count.level === 5)).toEqual({
      level: 5,
      total: 3,
      unread: 2,
    });
    expect(
      accountCounts.map(({ emailAccountId, unread, total }) => ({
        emailAccountId,
        unread,
        total,
      })),
    ).toEqual([
      { emailAccountId: work.id, unread: 1, total: 2 },
      { emailAccountId: home.id, unread: 1, total: 1 },
    ]);
  });
});
