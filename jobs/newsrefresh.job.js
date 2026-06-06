const users = require('../store/users');
const newsService = require('../services/news.service');

const REFRESH_INTERVAL_MS = parseInt(process.env.NEWS_REFRESH_INTERVAL_MS);

/**
 * Start the periodic background job that pre-warms the news cache for all users.
 *
 * The refresh interval (NEWS_REFRESH_INTERVAL_MS) should be set slightly less than
 * the cache TTL (NEWS_CACHE_TTL_MS) so the job always fires into an expired cache,
 * guaranteeing the cache is warm before the next user request — without redundant
 * API calls. e.g. TTL = 300000ms (5min), interval = 240000ms (4min).
 */
function start() {
    setInterval(() => {
        const timestamp = new Date().toISOString();
        let refreshed = 0;
        users.forEach(async (user) => {
            if (user.preferences && user.preferences.length) {
                await newsService.getNews(user.email, user.preferences).catch(() => {});
                refreshed++;
            }
        });
        console.log(`[NewsRefreshJob] ${timestamp} — ${refreshed} user(s) queued for refresh`);
    }, REFRESH_INTERVAL_MS);

    console.log(`\nNews refresh job started — interval: ${REFRESH_INTERVAL_MS}ms at ${new Date().toISOString()}\n`);
}

module.exports = { start };
