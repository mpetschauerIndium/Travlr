const mongoose = require('mongoose');
const { badRequest } = require('./app-error');
const { normalizeTripCode } = require('./trip-payload');
const { normalizeString } = require('./validation');

const objectIdPattern = /^[0-9a-fA-F]{24}$/;
const objectIdLengthAlphanumericPattern = /^[A-Za-z0-9]{24}$/;

const isNormalizedTripIdentifier = (value) =>
  Boolean(value) && typeof value === 'object' && ['code', 'objectId'].includes(value.type);

const normalizeTripIdentifier = (value, fieldName = 'tripCode') => {
  const rawValue = normalizeString(value, fieldName, { min: 2, max: 40 });

  if (objectIdPattern.test(rawValue)) {
    return {
      type: 'objectId',
      value: new mongoose.Types.ObjectId(rawValue),
      rawValue,
    };
  }

  if (objectIdLengthAlphanumericPattern.test(rawValue)) {
    throw badRequest(`${fieldName} must be a valid MongoDB ObjectId or trip code`);
  }

  return {
    type: 'code',
    value: normalizeTripCode(rawValue, fieldName),
    rawValue,
  };
};

const buildTripIdentityQuery = (identifier) => {
  const normalized = isNormalizedTripIdentifier(identifier)
    ? identifier
    : normalizeTripIdentifier(identifier);

  if (normalized.type === 'objectId') {
    return { _id: normalized.value };
  }

  return { code: normalized.value };
};

module.exports = {
  buildTripIdentityQuery,
  isNormalizedTripIdentifier,
  normalizeTripIdentifier,
};
