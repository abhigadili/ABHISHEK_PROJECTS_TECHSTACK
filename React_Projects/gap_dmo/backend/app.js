const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const compression = require('compression');
const EJS = require('ejs');
const log4js = require('log4js');
const noCache = require('nocache');
const cors = require('cors');
const config = require('./config');
const crudSession = require('./modules/crudSession');
const authMiddleware = require('./middlewares/Auth');
const apiGateway = require('./controllers/gateway');
const userController = require('./controllers/user');

// Initialize app
const app = express();
const logger = log4js.getLogger();
logger.level = config.LOG_LEVEL;

// Middleware setup
app.use(cors());
app.use(compression());
app.use(helmet());
app.use(noCache());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

app.use((req, res, next) => {
  res.set("Content-Security-Policy", "default-src *; img-src * 'self' data: https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' *; style-src 'self' 'unsafe-inline' *");
  next();
});

app.use(/\/(api|user)\/(.+)/, log4js.connectLogger(logger, { level: 'info', format: config.logFormat, nolog: '/app/status' }));

// Routes
app.all('/app/status', (req, res) => res.json({ status: 'OK' }));
app.use('/api', authMiddleware, apiGateway);
app.use('/user', userController);

// Template engine setup
app.engine('html', EJS.renderFile);
app.set('view engine', 'ejs');

// Static files setup
app.use(express.static(path.join(__dirname, "..", "build")));

app.get('/*', (req, res) => {
  res.sendFile(path.join(__dirname, "..", "build", "index.html"));
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (!err) return next();
  logger.error(err.stack || err);
  if (err.isAxiosError) {
    return res.status(err.response?.status || 500).json(err.response?.data);
  }
  res.status(500).json({ message: err.message });
});

// Start server
const startServer = () => {
  const server = app.listen(config.PORT, () => {
    logger.info(`Server is listening on port ${config.PORT}`);
  });
  server.keepAliveTimeout = 0;
};

startServer();

// // Initialize session and start server
// crudSession.init()
//   .then(startServer)
//   .catch(err => logger.error(err));

// Global error handling
process.on('uncaughtException', err => logger.error(err));
