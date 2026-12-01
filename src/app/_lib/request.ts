import "server-only";

import { headers } from "next/headers";

/**
 * The visitor's IP address, or null if unknown.
 *
 * A browser doesn't send its own address; the hosting platform's proxy adds it
 * in a header: `x-forwarded-for` ("client, proxy1, proxy2" -- the first one is
 * the visitor) or `x-real-ip`. Which header can be trusted depends on the
 * host, so for now this is used only as an EXTRA login limit; the per-username
 * limit is the main protection and works without it.
 *
 * Lives in app/_lib because reading headers is Next.js-specific: services in
 * src/server receive the value as a plain string (see LoginContext).
 */
export async function clientIp(): Promise<string | null> {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ip = forwarded || h.get("x-real-ip")?.trim() || null;
    // A header can be anything; keep only a sensible length.
    return ip ? ip.slice(0, 64) : null;
}
