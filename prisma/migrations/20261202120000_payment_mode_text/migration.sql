-- "How it was paid" becomes free text instead of a fixed list (owner's decision).
--
-- Written by hand: Prisma's generated version DROPS each column and adds an
-- empty one, which would erase how every past payment was made. Here each
-- column changes type IN PLACE, and the old codes become readable words in
-- the same step (the same words the new suggestions use):
--
--   CASH_OFFICE -> Cash-Office        TO_ACCOUNT      -> To account
--   CASH_OWNER  -> Cash-Owner         PAID_TO_STAFF   -> Paid to staff
--   CASH_CUSTOMER -> Cash-Customer    ONLINE_TRANSFER -> Online transfer
--   ONLINE      -> Online             OTHER           -> Other
--
-- ELSE keeps any unexpected value as its own text rather than losing it.

-- Customer payments
ALTER TABLE "Payment" ALTER COLUMN "mode" TYPE TEXT USING (
  CASE "mode"::text
    WHEN 'CASH_OFFICE' THEN 'Cash-Office'
    WHEN 'CASH_OWNER' THEN 'Cash-Owner'
    WHEN 'TO_ACCOUNT' THEN 'To account'
    WHEN 'PAID_TO_STAFF' THEN 'Paid to staff'
    WHEN 'OTHER' THEN 'Other'
    ELSE "mode"::text
  END
);

-- Refunds to customers
ALTER TABLE "Refund" ALTER COLUMN "mode" TYPE TEXT USING (
  CASE "mode"::text
    WHEN 'CASH_OFFICE' THEN 'Cash-Office'
    WHEN 'CASH_OWNER' THEN 'Cash-Owner'
    WHEN 'TO_ACCOUNT' THEN 'To account'
    WHEN 'PAID_TO_STAFF' THEN 'Paid to staff'
    WHEN 'OTHER' THEN 'Other'
    ELSE "mode"::text
  END
);

-- Staff salary entries (PAID / RECEIVED; NULL for the others stays NULL)
ALTER TABLE "StaffAccountEntry" ALTER COLUMN "mode" TYPE TEXT USING (
  CASE "mode"::text
    WHEN 'CASH_OFFICE' THEN 'Cash-Office'
    WHEN 'CASH_OWNER' THEN 'Cash-Owner'
    WHEN 'CASH_CUSTOMER' THEN 'Cash-Customer'
    WHEN 'ONLINE_TRANSFER' THEN 'Online transfer'
    WHEN 'OTHER' THEN 'Other'
    ELSE "mode"::text
  END
);

-- Accounts book typed entries
ALTER TABLE "AccountEntry" ALTER COLUMN "mode" TYPE TEXT USING (
  CASE "mode"::text
    WHEN 'CASH_OFFICE' THEN 'Cash-Office'
    WHEN 'CASH_OWNER' THEN 'Cash-Owner'
    WHEN 'ONLINE' THEN 'Online'
    WHEN 'OTHER' THEN 'Other'
    ELSE "mode"::text
  END
);

-- The fixed lists are no longer used by any column.
DROP TYPE "PaymentMode";
DROP TYPE "StaffPaymentMode";
DROP TYPE "AccountEntryMode";
