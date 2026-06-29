const { usernamePattern } = require('./auth-rules');
const { badRequest } = require('./app-error');
const { assertPlainObject, normalizeString, rejectUnknownFields } = require('./validation');

const normalizeUsername = (value) =>
  normalizeString(value, 'username', {
    min: 3,
    max: 64,
    pattern: usernamePattern,
    transform: (username) => username.toLowerCase(),
  });

const normalizePassword = (value, { min = 1 } = {}) => {
  if (value === undefined || value === null) {
    throw badRequest('password is required');
  }

  if (typeof value !== 'string') {
    throw badRequest('password must be a string');
  }

  if (!value.trim()) {
    throw badRequest('password is required');
  }

  if (value.length < min) {
    throw badRequest(`password must be at least ${min} characters`);
  }

  if (value.length > 128) {
    throw badRequest('password must be 128 characters or fewer');
  }

  return value;
};

const normalizeRegisterPayload = (body) => {
  const source = assertPlainObject(body);
  rejectUnknownFields(source, ['name', 'username', 'password']);

  return {
    name: normalizeString(source.name, 'name', { max: 100 }),
    username: normalizeUsername(source.username),
    password: normalizePassword(source.password, { min: 8 }),
  };
};

const normalizeLoginPayload = (body) => {
  const source = assertPlainObject(body);
  rejectUnknownFields(source, ['username', 'password']);

  return {
    username: normalizeUsername(source.username),
    password: normalizePassword(source.password),
  };
};

module.exports = {
  normalizeLoginPayload,
  normalizeRegisterPayload,
  normalizeUsername,
};
