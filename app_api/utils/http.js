const { AppError } = require('./app-error');

const duplicateKeyCode = 11000;

const sendJson = (res, status, content = undefined) => {
  if (status === 204) {
    return res.status(status).send();
  }

  return res.status(status).json(content);
};

const validationDetails = (error) =>
  Object.values(error.errors || {}).map((fieldError) => fieldError.message);

const normalizeError = (error, fallbackStatus, fallbackMessage) => {
  if (error instanceof AppError) {
    return {
      status: error.statusCode,
      body: { message: error.message, ...(error.details ? { details: error.details } : {}) },
    };
  }

  if (error?.name === 'ValidationError') {
    return {
      status: 400,
      body: {
        message: 'Validation failed',
        details: validationDetails(error),
      },
    };
  }

  if (error?.code === duplicateKeyCode) {
    const fields = Object.keys(error.keyPattern || error.keyValue || {});
    const fieldText = fields.length > 0 ? ` ${fields.join(', ')}` : ' unique value';

    return {
      status: 409,
      body: { message: `A record with that${fieldText} already exists` },
    };
  }

  if (error?.name === 'CastError' && error?.kind === 'ObjectId') {
    return {
      status: 400,
      body: { message: 'Invalid MongoDB ObjectId' },
    };
  }

  if (error?.name === 'StrictModeError') {
    return {
      status: 400,
      body: { message: 'Request contains unsupported fields' },
    };
  }

  return {
    status: fallbackStatus,
    body: { message: fallbackMessage },
  };
};

const sendError = (res, error, fallbackStatus = 500, fallbackMessage = 'Unexpected server error') => {
  const { status, body } = normalizeError(error, fallbackStatus, fallbackMessage);
  return sendJson(res, status, body);
};

module.exports = {
  sendJson,
  sendError,
};
