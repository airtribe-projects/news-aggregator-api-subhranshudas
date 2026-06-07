/**
 * NewsCache is an in-memory TTL cache for news articles, keyed by user email.
 *
 * Representative cache shape:
 * {
 *   "clark@superman.com": {
 *     value: [{ title, description, url, image, publishedAt, source }, ...],
 *     expiresAt: 1717500000000   // Date.now() + TTL_MS
 *   }
 * }
 *
 * @typedef {Object} CacheEntry
 * @property {Array} value - cached articles
 * @property {number} expiresAt - timestamp in ms
 */

const TTL_MS = parseInt(process.env.NEWS_CACHE_TTL_MS);

class NewsCache {
    #cache = new Map();

    /**
     * Get cached articles for a user if not expired.
     * @param {string} email
     * @returns {Array | null}
     */
    get(email) {
        const entry = this.#cache.get(email);
        if (!entry) return null;
        if (Date.now() > entry.expiresAt) {
            this.invalidate(email);
            return null;
        }
        return entry.value;
    }

    /**
     * Store articles for a user. Uses configured TTL by default, or a custom TTL if provided.
     * @param {string} email
     * @param {Array} articles
     * @param {number} [ttlMs] - optional override TTL in milliseconds
     */
    set(email, articles, ttlMs = TTL_MS) {
        if (!Number.isFinite(ttlMs) || ttlMs <= 0) throw new Error(`Invalid TTL: ${ttlMs}`);
        this.#cache.set(email, {
            value: articles,
            expiresAt: Date.now() + ttlMs,
        });
    }

    /**
     * Check if a valid (non-expired) cache entry exists for a user.
     * @param {string} email
     * @returns {boolean}
     */
    has(email) {
        return this.get(email) !== null;
    }

    /**
     * Invalidate cache for a user.
     * @param {string} email
     */
    invalidate(email) {
        this.#cache.delete(email);
    }
}

module.exports = new NewsCache();
