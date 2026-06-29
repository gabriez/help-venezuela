/**
 * Sliding-window rate limiter — IP-based, in-memory.
 *
 * Design:
 * - Maintains a Map<key, number[]> of request timestamps per client.
 * - On each `check()` it prunes timestamps outside the window.
 * - If the count exceeds `maxRequests`, it returns `allowed: false` with
 *   the remaining ms until the client can retry.
 * - A background timer runs every `cleanupIntervalMs` to evict stale entries
 *   that have no timestamps left, preventing memory leaks from one-hit clients.
 *
 * Thread-safety: This is a single-process, single-instance limiter. On Vercel
 * Edge each instance maintains its own counter, which is acceptable for basic
 * DDOS mitigation — an attacker would need to saturate every edge instance.
 */

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

interface RateLimitBucket {
  timestamps: number[];
}

const CLEANUP_INTERVAL_MS = 60_000; // sweep stale keys every 60 s

export class SlidingWindowRateLimiter {
  private store = new Map<string, RateLimitBucket>();
  private config: RateLimitConfig;
  private cleanupTimer: ReturnType<typeof setInterval> | null = null;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  /** Start the periodic cleanup timer. Call once at app init. */
  start(): void {
    if (this.cleanupTimer) return;
    this.cleanupTimer = setInterval(() => this.cleanup(), CLEANUP_INTERVAL_MS);
    // Allow the process to exit even if the timer is still alive
    if (
      this.cleanupTimer &&
      typeof this.cleanupTimer === "object" &&
      "unref" in this.cleanupTimer
    ) {
      (this.cleanupTimer as NodeJS.Timeout).unref();
    }
  }

  /** Stop the cleanup timer. */
  stop(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  /**
   * Check whether `key` (typically an IP address) is allowed to proceed.
   * If allowed, records the request. If denied, returns the ms until
   * the client should retry.
   */
  check(key: string): RateLimitResult {
    const now = Date.now();
    let bucket = this.store.get(key);

    if (!bucket) {
      bucket = { timestamps: [] };
      this.store.set(key, bucket);
    }

    // Prune entries outside the window
    const cutoff = now - this.config.windowMs;
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    if (bucket.timestamps.length >= this.config.maxRequests) {
      // Next available slot = oldest timestamp + windowMs
      const oldest = bucket.timestamps[0]!;
      const resetMs = Math.max(0, this.config.windowMs - (now - oldest));
      return { allowed: false, remaining: 0, resetMs };
    }

    bucket.timestamps.push(now);
    return {
      allowed: true,
      remaining: this.config.maxRequests - bucket.timestamps.length,
      resetMs: 0,
    };
  }

  /** Reset the bucket for a given key (useful for tests or manual override). */
  reset(key: string): void {
    this.store.delete(key);
  }

  /** Remove stale entries that have no recent activity. */
  private cleanup(): void {
    const now = Date.now();
    const cutoff = now - this.config.windowMs;
    for (const [key, bucket] of this.store) {
      bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);
      if (bucket.timestamps.length === 0) {
        this.store.delete(key);
      }
    }
  }
}

// ─── Pre-built limiters for common use-cases ──────────────────────────

/** Mutations (POST / PUT / DELETE) — 30 requests per 60 s per IP */
export const mutationLimiter = new SlidingWindowRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

/** Auth / login — 5 requests per 60 s per IP */
export const authLimiter = new SlidingWindowRateLimiter({
  windowMs: 60_000,
  maxRequests: 5,
});
