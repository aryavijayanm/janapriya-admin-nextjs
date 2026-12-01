import { z } from "zod";
import { dateField, optionalText, rupees } from "./order";
import { paymentModeText } from "./text";

// Shared by the server (order.actions, payment.service) and the browser (the
// payment dialogs), so both enforce the same rules. No @prisma/client import:
// this file ends up in the browser bundle.

export const paymentSchema = z.object({
    amount: rupees("Amount"),
    // Typed by the user (often recorded days later) -- never defaulted.
    paidOn: dateField("Paid on date"),
    // Free text ("Cash-Office", "JF"...), see validators/text.ts.
    mode: paymentModeText("Please write how it was paid"),
    // e.g. "Rama SBI" -- optional
    accountDetails: optionalText.pipe(z.string().max(200, "Account details are too long").nullable()),
});

export const voidPaymentSchema = z.object({
    reason: z
        .string()
        .trim()
        .min(1, "Please give a reason for voiding this payment")
        .max(200, "The reason is too long"),
});

export const paymentIdSchema = z.number().int().positive();

// --- Refunds (after End order) ---------------------------------------------------

export const refundSchema = z.object({
    amount: rupees("Refund amount"),
    // Typed by the user -- never defaulted, never in the future.
    refundedOn: dateField("Refund date"),
    mode: paymentModeText("Please write how it was refunded"),
    accountDetails: optionalText.pipe(z.string().max(200, "Account details are too long").nullable()),
    remarks: z.string().trim().min(1, "Please add remarks").max(200, "Remarks can be at most 200 characters"),
});

// --- Write off (Owner only, after End order) ----------------------------------

export const writeOffSchema = z.object({
    // Typed as DD/MM/YYYY on screen, sent as yyyy-mm-dd (parseDayMonthYear).
    writtenOffOn: dateField("Write-off date"),
    reason: z.string().trim().min(1, "Please give the reason for the write-off").max(200, "The reason can be at most 200 characters"),
});

export type PaymentInput = z.infer<typeof paymentSchema>;
export type VoidPaymentInput = z.infer<typeof voidPaymentSchema>;
export type RefundInput = z.infer<typeof refundSchema>;
export type WriteOffInput = z.infer<typeof writeOffSchema>;
