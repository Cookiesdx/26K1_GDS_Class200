const path = require('path');
const express = require('express');

const auth = require('./middleware/auth');

const root = path.join(__dirname, '..');

function createApp() {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(root, 'views'));
  app.use(express.json({ limit: '200kb' }));
  app.use('/vendor/leaflet', express.static(path.join(root, 'node_modules', 'leaflet', 'dist')));
  app.use('/vendor/fontsource/be-vietnam-pro', express.static(path.join(root, 'node_modules', '@fontsource', 'be-vietnam-pro')));
  app.use('/vendor/fontsource/noto-serif', express.static(path.join(root, 'node_modules', '@fontsource', 'noto-serif')));
  app.use(express.static(path.join(root, 'public'), { setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff') }));
  app.disable('x-powered-by');

  app.use(auth.attach);

  app.use('/api', require('./modules/museums/routes.public'));
  app.use('/api', require('./modules/exhibits/routes.public'));
  app.use('/api', require('./modules/geo/routes'));
  app.use('/api', require('./modules/routing/routes'));
  app.use('/admin', require('./modules/auth/routes'));
  app.use('/admin', require('./modules/admin/routes'));
  app.use('/', require('./modules/pages/routes'));
  app.use('/', require('./modules/museums/pages'));
  app.use(require('./middleware/not-found'));
  app.use(require('./middleware/error-handler'));

  return app;
}

module.exports = { createApp };
