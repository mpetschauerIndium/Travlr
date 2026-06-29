const express = require('express');
const path = require('path');
const cors = require('cors');

const { connectToDatabase } = require('./app_api/models/db');

const port = Number(process.env.PORT || 3000);
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:4200';

const apiRequestLogger = (req, res, next) => {
  const startedAt = Date.now();

  res.on('finish', () => {
    const elapsedMs = Date.now() - startedAt;
    console.log(`[api] ${req.method} ${req.originalUrl} ${res.statusCode} ${elapsedMs}ms`);
  });

  next();
};

const createApiDatabaseMiddleware = (databaseConnector) => async (_req, res, next) => {
  try {
    await databaseConnector();
    return next();
  } catch (err) {
    console.error('[api] MongoDB unavailable:', err.message);
    return res.status(503).json({ message: 'Database unavailable. Verify MongoDB is running.' });
  }
};

const createApiNotFoundHandler = () => (req, res) =>
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });

const createErrorHandler = () => (err, req, res, _next) => {
  console.error('Unhandled request error:', err);

  if (req.path.startsWith('/api')) {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Request body must contain valid JSON' });
    }

    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ message: 'Request body is too large' });
    }

    return res.status(500).json({ message: 'Unexpected server error' });
  }

  return res.status(500).send('Unexpected server error');
};

const createApp = ({
  apiRouter = require('./app_api/routes'),
  databaseConnector = connectToDatabase,
  mainRouter = require('./app_server/routes'),
} = {}) => {
  const app = express();

  app.set('views', path.join(__dirname, 'app_server', 'views'));
  app.set('view engine', 'hbs');

  app.use(
    cors({
      origin: clientOrigin,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb', strict: true }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.use(
    '/api',
    apiRequestLogger,
    createApiDatabaseMiddleware(databaseConnector),
    apiRouter,
    createApiNotFoundHandler()
  );
  app.use(express.static(path.join(__dirname, 'public')));
  app.use('/', mainRouter);
  app.use(createErrorHandler());

  return app;
};

const app = createApp();

const startServer = async () => {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

if (require.main === module) {
  startServer().catch((err) => {
    console.error('MongoDB startup failed:', err.message);
    process.exitCode = 1;
  });
}

module.exports = app;
module.exports.createApp = createApp;
module.exports.startServer = startServer;
