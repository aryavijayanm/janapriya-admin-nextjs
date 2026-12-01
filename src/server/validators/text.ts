import { z } from "zod";

// Free-text limits, shared by every schema and every form (the text boxes use
// the same numbers as maxLength), so the browser and the server always agree.
// No @prisma/client import: this file ends up in the browser bundle.

/** Remarks on a customer, staff member or order: room for family details. */
export const REMARKS_MAX_LENGTH = 1000;
/** A duty period's stop note ("left early morning", "hospitalised"). */
export const NOTE_MAX_LENGTH = 500;

// --- "How it was paid" -------------------------------------------------------
//
// Free text (owner's decision), not a fixed list: new accounts like "JF" or
// "SF" can be typed without a code change. To keep the same thing spelled the
// same way, the box suggests the usual values as you type (PaymentModeInput).
// Used by customer payments, refunds, staff salary and the accounts book.

export const PAYMENT_MODE_MAX_LENGTH = 50;
export const PAYMENT_MODE_PLACEHOLDER = "Cash-Office, Cash-Owner, JF, SF...";
/** Offered while typing; anything else can still be typed. */
export const PAYMENT_MODE_SUGGESTIONS = [
    "Cash-Office",
    "Cash-Owner",
    "JF",
    "SF",
    "VF",
    "AF",
    "VMF",
    "SU",
    "Gpay-Owner",
    "SH",
    "AH",
    "Paid to staff",
    "Cash-Customer",
    "Other",
] as const;

/** Required "how it was paid" text, e.g. paymentModeText("Please write how it was paid"). */
export const paymentModeText = (requiredMessage: string) =>
    z
        .string({ error: requiredMessage })
        .trim()
        .min(1, requiredMessage)
        .max(PAYMENT_MODE_MAX_LENGTH, `Keep it short: at most ${PAYMENT_MODE_MAX_LENGTH} characters`);

/**
 * Optional free text with a maximum length: trimmed, "" becomes null.
 * e.g. limitedText(REMARKS_MAX_LENGTH, "Remarks")
 */
export const limitedText = (max: number, label: string) =>
    z
        .string()
        .trim()
        .max(max, `${label} can be at most ${max} characters`)
        .transform((value) => (value === "" ? null : value));
