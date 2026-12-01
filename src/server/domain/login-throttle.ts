// Login protection: after too many WRONG passwords, stop accepting tries for a
// while. A pure rule (no database), so it's simple to read and to test; the
// counting lives in auth.service.
//
// Two limits, both over a sliding 15-minute window:
//   - per username: stops someone guessing one account's password
//   - per IP address: stops one computer trying many usernames
//
// The block is never permanent. A permanent lock would let anyone lock the
// Owner out on purpose just by typing wrong passwords; a short wait stops
// guessing without handing out that power.

export const LOGIN_WINDOW_MINUTES = 15;
export const MAX_FAILED_PER_USERNAME = 5;
export const MAX_FAILED_PER_IP = 20;

const MINUTE_MS = 60 * 1000;

/**
 * When the block lifts, or null if not blocked.
 *
 * `recentFailures`: times of the wrong attempts inside the window, NEWEST
 * FIRST, at most `max` of them (the caller only needs to load that many).
 * With `max` failures inside the window, the next try is refused until the
 * oldest of those `max` leaves the window -- then fewer than `max` remain.
 *
 *   max 5, failures at 10:01 10:02 10:03 10:04 10:05 -> blocked until 10:16
 *   (10:01 + 15 minutes); at 10:16 only four remain, so one more try is allowed.
 */
export function blockedUntil(recentFailures: Date[], max: number, now: Date): Date | null {
    if (recentFailures.length < max) return null;
    const oldestCounted = recentFailures[max - 1];
    const until = new Date(oldestCounted.getTime() + LOGIN_WINDOW_MINUTES * MINUTE_MS);
    return until > now ? until : null;
}

/** Whole minutes left to wait, at least 1 ("try again in 12 minutes"). */
export function minutesUntil(until: Date, now: Date): number {
    return Math.max(1, Math.ceil((until.getTime() - now.getTime()) / MINUTE_MS));
}

/** The start of the counting window. */
export function loginWindowStart(now: Date): Date {
    return new Date(now.getTime() - LOGIN_WINDOW_MINUTES * MINUTE_MS);
}
