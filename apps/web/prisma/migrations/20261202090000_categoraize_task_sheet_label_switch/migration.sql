-- Per-label choice whether its emails' tasks and deadlines appear in the
-- Task Sheet. Additive; existing labels stay visible except Promotions and
-- Newsletters, whose "Shop now" and newsletter dates are not the user's tasks.
ALTER TABLE "CategorizeCategory"
  ADD COLUMN "showInTaskSheet" BOOLEAN NOT NULL DEFAULT true;

UPDATE "CategorizeCategory"
SET "showInTaskSheet" = false
WHERE lower(trim("name")) IN ('promotions', 'newsletters');
