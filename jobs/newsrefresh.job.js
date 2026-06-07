const users = require('../store/users');
const newsService = require('../services/news.service');

// default to 40 minutes if not set, should be less than NEWS_CACHE_TTL_MS
const REFRESH_INTERVAL_MS = parseInt(process.env.NEWS_REFRESH_INTERVAL_MS) || 2400000; 

/**
 * Start the periodic background job that pre-warms the news cache for all users.
 *
 * The refresh interval (NEWS_REFRESH_INTERVAL_MS) should be set slightly less than
 * the cache TTL (NEWS_CACHE_TTL_MS) so the job always fires into an expired cache,
 * guaranteeing the cache is warm before the next user request — without redundant
 * API calls. e.g. TTL = 300000ms (5min), interval = 240000ms (4min).
 */
function start() {
    let isRunning = false;
    setInterval(async () => {
        if (isRunning) return;
        isRunning = true;
        const timestamp = new Date().toISOString();
        let refreshed = 0;
        for (const user of users.values()) {
            if (user.preferences && user.preferences.length) {
                const ok = await newsService.getNews(user.email, user.preferences).then(() => true).catch((err) => {
                    console.error(`[NewsRefreshJob] Failed to refresh cache for ${user.email}: ${err.message}`);
                    return false;
                });
                if (ok) refreshed++;
            }
        }
        console.log(`[NewsRefreshJob] ${timestamp} — ${refreshed} user(s) queued for refresh`);
        isRunning = false;
    }, REFRESH_INTERVAL_MS);

    console.log(`\nNews refresh job started — interval: ${REFRESH_INTERVAL_MS}ms at ${new Date().toISOString()}\n`);
}

module.exports = { start };
