/**
 * Logs every incoming HTTP request with method, path, status code, and duration.
 * Uses the 'finish' event so the final status code is known after handlers run.
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration}ms]`);
  });

  next();
};

module.exports = requestLogger;
