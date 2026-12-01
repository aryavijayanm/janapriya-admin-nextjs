import { z } from "zod";
import { dateField, rupees } from "./order";
import { paymentModeText } from "./text";

// Shared by the server (staff.actions, staff-account.service) and the browser
// (the staff account dialogs), so both enforce the same rules. No
// @prisma/client import: this file ends up in the browser bundle.
//
// Dates arrive as yyyy-mm-dd: the form's DD/MM/YYYY text box is converted
// with parseDayMonthYear() (lib/date.ts) before sending.
//
// "How it was paid / received" is free text now (validators/text.ts), so the
// old fixed lists and their labels are gone.

/**
 * The hint next to "Balance to pay": which account the salary may be paid
 * from, by the branch of the order it was earned on (see domain/staff-pay-source.ts).
 * One place for the wording, so every screen says it the same way.
 */
export const PAY_SOURCE_HINTS: Record<"KERALA" | "OUTSIDE", string> = {
    KERALA: "Use Janapriya Acc or office cash(less than 10k)",
    OUTSIDE: "Don't use Janapriya Acc",
};

/**
 * The kind of passbook entry:
 *   PAID      -- money given to the staff (stored as a minus amount; shown in "Paid")
 *   EXTRA     -- a one-time amount added for them (plus; shown as "Earning" in "Earned")
 *   RECEIVED  -- money the staff paid back (plus; closes what they owe)
 *   WRITE_OFF -- what they owe, forgiven by the Owner (plus; no money moves)
 * RECEIVED and WRITE_OFF only while the staff owes, and at most what they owe.
 * The sign is for adding up; the type is for meaning, rules and display.
 * (Duty corrections need no entry type: they show up as To settle by themselves.)
 */
export type StaffEntryTypeValue = "PAID" | "EXTRA" | "RECEIVED" | "WRITE_OFF";

/** What each entry type is called on screen. */
export const STAFF_ENTRY_TYPE_LABELS: Record<StaffEntryTypeValue, string> = {
    PAID: "Paid to staff",
    EXTRA: "Earning",
    RECEIVED: "Received from staff",
    WRITE_OFF: "Write off",
};

/** Only the Owner may forgive money (add or void a WRITE_OFF). */
export const WRITE_OFF_ROLES = ["OWNER"] as const;

const remarks = z
    .string()
    .trim()
    .min(1, "Please add remarks (what it was for)")
    .max(200, "Remarks can be at most 200 characters");

const accountDetails = z
    .string()
    .trim()
    .max(200, "Account details can be at most 200 characters")
    .transform((value) => (value === "" ? null : value));

// Free text ("Cash-Office", "JF"...), see validators/text.ts.
const mode = paymentModeText("Please write how it was paid");

/**
 * "+ Add entry": money PAID to the staff, a one-time EXTRA for them, or --
 * while they owe -- money RECEIVED back or a WRITE_OFF. The amount is always
 * typed as a positive number; the server stores the sign. No manual
 * deductions (owner's decision).
 */
export const staffEntrySchema = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("PAID"),
        amount: rupees("Amount"),
        entryDate: dateField("Date of pay"),
        remarks,
        mode,
        accountDetails,
    }),
    z.object({
        type: z.literal("EXTRA"),
        amount: rupees("Amount"),
        entryDate: dateField("Date"),
        remarks,
    }),
    z.object({
        type: z.literal("RECEIVED"),
        amount: rupees("Amount"),
        entryDate: dateField("Date received"),
        remarks,
        mode: paymentModeText("Please write how it was received"),
        accountDetails,
    }),
    z.object({
        type: z.literal("WRITE_OFF"),
        amount: rupees("Amount"),
        entryDate: dateField("Date"),
        remarks,
    }),
]);

/**
 * "Clear the salary now".
 *   expectedFinalAmount -- the final amount the person saw; the server refuses
 *                          if it recalculates a different one (no surprises)
 *   payment             -- how and when it's paid; needed only when the final
 *                          amount is above 0 (null when nothing is paid)
 */
export const clearSalarySchema = z.object({
    expectedFinalAmount: z.number().int(),
    payment: z
        .object({
            paidOn: dateField("Date of pay"),
            mode,
            remarks,
            accountDetails,
        })
        .nullable(),
});

export const voidStaffEntrySchema = z.object({
    reason: z.string().trim().min(1, "Please give a reason for voiding this entry").max(200, "The reason is too long"),
});

export const staffEntryIdSchema = z.number().int().positive();

export type StaffEntryInput = z.infer<typeof staffEntrySchema>;
export type ClearSalaryInput = z.infer<typeof clearSalarySchema>;
