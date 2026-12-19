require('./config/env');
const { createApp } = require('./app');
const { logDbStatus } = require('./db/status');
const { port } = require('./config/env');

(async () => {
  if (process.env.npm_lifecycle_event === 'dev') {
    try {
      await logDbStatus();
    } catch {
      process.exit(1);
    }
  }
  const app = createApp();
  app.listen(port, () => console.log(`WebGIS bảo tàng Hà Nội chạy tại http://localhost:${port}  ·  Quản trị: /admin`));
})();
