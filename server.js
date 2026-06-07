const app = require('./app');
const newsRefreshJob = require('./jobs/newsrefresh.job');
const port = process.env.PORT || 3000;

// check for required environment variables
// can be made more robust by using a library
const REQUIRED_ENV = [
    'JWT_SECRET',
    'JWT_EXPIRY',
    'NEWS_API_URL',
    'NEWS_API_KEY',
    'NEWS_PROVIDER',
    'NEWS_CACHE_TTL_MS',
    'NEWS_REFRESH_INTERVAL_MS',
];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
}

app.listen(port, (err) => {
    if (err) return console.log('Something bad happened', err);
    console.log(`Server is listening on ${port}`);
    newsRefreshJob.start();
});
