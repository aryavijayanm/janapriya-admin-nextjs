"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useServerAction } from "@/hooks/useServerAction";
import type { DailyJobsReport } from "@/server/jobs/daily";
import { runNightlyJobAction } from "./dashboard.actions";

/** One plain-English line for what the run did. */
function describe(report: DailyJobsReport): string {
    const contracts =
        report.contractsCreated === 0
            ? "No new contracts were due"
            : `${report.contractsCreated} new contract${report.contractsCreated === 1 ? "" : "s"} created`;
    return `Done. ${contracts}; ${report.staffBalancesChecked} staff balances checked (${report.staffBalancesChanged} updated).`;
}

/**
 * Runs the nightly job (new contracts + staff balances) on demand. Safe to
 * press again -- it only does what is due. Disabled while running, so a
 * double-click can't start two runs. The result shows after the button.
 */
export function RunNightlyJobButton() {
    const { run, isPending, error } = useServerAction();
    const [done, setDone] = useState("");

    async function handleClick() {
        setDone("");
        const result = await run(() => runNightlyJobAction());
        if (result.ok) setDone(describe(result.report));
    }

    return (
        <div className="flex flex-col items-end gap-2">
            <Button
                size="sm"
                variant="secondary"
                isLoading={isPending}
                onClick={handleClick}
                title="Creates contracts that are due and refreshes staff balances -- the same job that runs every night at 02:00"
            >
                <RefreshCw className="h-4 w-4" />
                Run nightly job
            </Button>
            {done && <Alert variant="success">{done}</Alert>}
            {error && <Alert variant="error">{error}</Alert>}
        </div>
    );
}
