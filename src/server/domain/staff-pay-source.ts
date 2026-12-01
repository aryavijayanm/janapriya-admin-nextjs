// Which account a staff member's "Balance to pay" should be paid from.
//
// Salary earned on a KERALA order may be paid from office cash or the
// Janapriya account; salary earned on an OUTSIDE order must not come from the
// Janapriya account. The staff account page shows that as a hint next to the
// balance. A pure rule (no database), so the page and any future screen agree.
//
// Advances, extras and what was owed at the last clearing belong to no order,
// so a balance from BOTH branches can't be split exactly -- then the parts
// are shown side by side and the office decides:
//
//   Kerala ₹10,000 + Outside ₹5,000 + advances −₹3,000 = ₹12,000 to pay
//     -> split { kerala: 10000, outside: 5000, other: -3000 }

export type PayBranch = "KERALA" | "OUTSIDE";

export type PaySource =
    /** All of it comes from one branch's orders. */
    | { kind: "single"; branch: PayBranch }
    /** From both: kerala + outside + other = the balance. */
    | { kind: "split"; kerala: number; outside: number; other: number };

export interface PaySourceInput {
    /** The Balance to pay (negative = the staff has to return money). */
    balance: number;
    /** Duty earned since the last clearing, per branch of the order it was worked on. */
    earned: Record<PayBranch, number>;
    /** Branch of the order of the staff's most recent duty, or null if they never had one. */
    latestDutyBranch: PayBranch | null;
}

/**
 * null = no hint:
 *   - nothing to pay, or the staff has to RETURN money (it comes to the office);
 *   - no duty to settle and the staff never had a duty.
 * With no duty to settle (only an extra, or a balance from last time), the
 * branch of the latest duty decides (owner's decision).
 */
export function paySource({ balance, earned, latestDutyBranch }: PaySourceInput): PaySource | null {
    if (balance <= 0) return null;

    const fromKerala = earned.KERALA !== 0;
    const fromOutside = earned.OUTSIDE !== 0;

    if (fromKerala && fromOutside) {
        return { kind: "split", kerala: earned.KERALA, outside: earned.OUTSIDE, other: balance - earned.KERALA - earned.OUTSIDE };
    }
    if (fromKerala) return { kind: "single", branch: "KERALA" };
    if (fromOutside) return { kind: "single", branch: "OUTSIDE" };
    return latestDutyBranch ? { kind: "single", branch: latestDutyBranch } : null;
}
