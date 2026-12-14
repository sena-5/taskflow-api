const fs = require('fs/promises');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

/**
 * Logs incoming HTTP requests (timestamp, method, endpoint)
 * to both the console and logs/requests.log.
 */
const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] ${req.method} ${req.originalUrl}`;

  console.log(logLine);

  fs.mkdir(LOG_DIR, { recursive: true })
    .then(() => fs.appendFile(LOG_FILE, `${logLine}\n`, 'utf8'))
    .catch((err) => {
      console.error('Log dosyasına yazılırken hata oluştu:', err.message);
    });

  next();
};

module.exports = logger;
