"use server";

// Server Actions for the dashboard. Same thin shape as every action:
// session -> service -> refresh -> plain result (no input, so no Zod step).

import { revalidatePath } from "next/cache";
import { requireUser } from "@/app/_lib/session";
import { toActionError, type ActionFailure } from "@/app/_lib/action-result";
import { runDailyJobsNow, type DailyJobsReport } from "@/server/jobs/daily";

export type RunNightlyJobResult = { ok: true; report: DailyJobsReport } | ActionFailure;

/** "Run nightly job": runs the 02:00 jobs now and returns what they did. */
export async function runNightlyJobAction(): Promise<RunNightlyJobResult> {
    const { db, user } = await requireUser();

    let report: DailyJobsReport;
    try {
        report = await runDailyJobsNow(db, user);
    } catch (error) {
        return toActionError(error);
    }
    // New contracts and balances show up on every page, not just here.
    revalidatePath("/", "layout");
    return { ok: true, report };
}
