const { badRequest } = require('./app-error');

const isPlainObject = (value) =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const assertPlainObject = (value, label = 'request body') => {
  if (!isPlainObject(value)) {
    throw badRequest(`${label} must be an object`);
  }

  return value;
};

const rejectUnknownFields = (source, allowedFields, label = 'request body') => {
  const allowed = new Set(allowedFields);
  const unknownFields = Object.keys(source).filter((field) => !allowed.has(field));

  if (unknownFields.length > 0) {
    throw badRequest(`${label} contains unsupported fields`, unknownFields);
  }
};

const normalizeString = (
  value,
  fieldName,
  { required = true, min = 1, max = 255, pattern, transform } = {}
) => {
  if (value === undefined || value === null) {
    if (required) {
      throw badRequest(`${fieldName} is required`);
    }

    return undefined;
  }

  if (typeof value !== 'string') {
    throw badRequest(`${fieldName} must be a string`);
  }

  let normalized = value.trim();
  if (transform) {
    normalized = transform(normalized);
  }

  if (!normalized) {
    if (required) {
      throw badRequest(`${fieldName} is required`);
    }

    return undefined;
  }

  if (normalized.length < min) {
    throw badRequest(`${fieldName} must be at least ${min} characters`);
  }

  if (normalized.length > max) {
    throw badRequest(`${fieldName} must be ${max} characters or fewer`);
  }

  if (pattern && !pattern.test(normalized)) {
    throw badRequest(`${fieldName} has an invalid format`);
  }

  return normalized;
};

const normalizeNumber = (
  value,
  fieldName,
  { required = true, integer = false, min = Number.NEGATIVE_INFINITY, max = Number.POSITIVE_INFINITY } = {}
) => {
  if (value === undefined || value === null || value === '') {
    if (required) {
      throw badRequest(`${fieldName} is required`);
    }

    return undefined;
  }

  if (typeof value === 'boolean' || typeof value === 'object') {
    throw badRequest(`${fieldName} must be a number`);
  }

  const normalized = Number(value);

  if (!Number.isFinite(normalized)) {
    throw badRequest(`${fieldName} must be a number`);
  }

  if (integer && !Number.isInteger(normalized)) {
    throw badRequest(`${fieldName} must be an integer`);
  }

  if (normalized < min) {
    throw badRequest(`${fieldName} must be at least ${min}`);
  }

  if (normalized > max) {
    throw badRequest(`${fieldName} must be ${max} or less`);
  }

  return normalized;
};

const normalizeDate = (value, fieldName, { required = true } = {}) => {
  if (value === undefined || value === null || value === '') {
    if (required) {
      throw badRequest(`${fieldName} is required`);
    }

    return undefined;
  }

  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw badRequest(`${fieldName} must be a valid date`);
  }

  const normalized = new Date(value);

  if (Number.isNaN(normalized.valueOf())) {
    throw badRequest(`${fieldName} must be a valid date`);
  }

  return normalized;
};

module.exports = {
  assertPlainObject,
  isPlainObject,
  normalizeDate,
  normalizeNumber,
  normalizeString,
  rejectUnknownFields,
};
