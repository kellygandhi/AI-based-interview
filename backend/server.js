const app = require('./src/app');
const connectDB = require('./src/config/db');
const { port } = require('./src/config/env');

(async () => {
  await connectDB();

  const server = app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] MockMate AI API listening on port ${port}`);
  });

  process.on('unhandledRejection', (err) => {
    console.error('[server] Unhandled rejection:', err);
    server.close(() => process.exit(1));
  });
})();
