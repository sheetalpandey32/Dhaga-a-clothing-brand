import env from '../config/env.js';

const PG_MESSAGES = {
  23505: 'A record with this value already exists',
  23502: 'A required field is missing',
  23503: 'A referenced record does not exist',
  23514: 'A value violates a database rule',
  22001: 'A value is too long',
  22003: 'A number is out of range',
  '22P02': 'A value has an invalid format',
};

export const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';

  // Postgres errors (drizzle wraps them in `cause`)
  const pg = err?.cause?.code ? err.cause : err;
  if (pg?.code && PG_MESSAGES[pg.code]) {
    status = 400;
    message = PG_MESSAGES[pg.code];
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  }

  if (status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
    if (env.isProd) message = 'Something went wrong. Please try again later.';
  }

  res.status(status).json({
    success: false,
    message,
    ...(env.isProd || status < 500 ? {} : { stack: err.stack }),
  });
};
