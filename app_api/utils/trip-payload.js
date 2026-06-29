const { safeImagePattern, tripCodePattern } = require('./trip-rules');
const {
  assertPlainObject,
  normalizeDate,
  normalizeNumber,
  normalizeString,
  rejectUnknownFields,
} = require('./validation');

const allowedTripFields = [
  'name',
  'code',
  'length',
  'start',
  'resort',
  'perPerson',
  'image',
  'description',
];

const normalizeTripCode = (value, fieldName = 'code') =>
  normalizeString(value, fieldName, {
    min: 2,
    max: 40,
    pattern: tripCodePattern,
    transform: (code) => code.toUpperCase(),
  });

const buildTripPayload = (body) => {
  const source = assertPlainObject(body);
  rejectUnknownFields(source, allowedTripFields);

  return {
    name: normalizeString(source.name, 'name', { max: 100 }),
    code: normalizeTripCode(source.code),
    length: normalizeNumber(source.length, 'length', { integer: true, min: 1, max: 365 }),
    start: normalizeDate(source.start, 'start'),
    resort: normalizeString(source.resort, 'resort', { max: 100 }),
    perPerson: normalizeNumber(source.perPerson, 'perPerson', { min: 0, max: 100000 }),
    image: normalizeString(source.image, 'image', { max: 255, pattern: safeImagePattern }),
    description: normalizeString(source.description, 'description', { max: 5000 }),
  };
};

const validateTripPayload = (payload) => {
  const source = assertPlainObject(payload, 'trip payload');
  rejectUnknownFields(source, allowedTripFields, 'trip payload');

  normalizeString(source.name, 'name', { max: 100 });
  normalizeTripCode(source.code);
  normalizeNumber(source.length, 'length', { integer: true, min: 1, max: 365 });
  normalizeDate(source.start, 'start');
  normalizeString(source.resort, 'resort', { max: 100 });
  normalizeNumber(source.perPerson, 'perPerson', { min: 0, max: 100000 });
  normalizeString(source.image, 'image', { max: 255, pattern: safeImagePattern });
  normalizeString(source.description, 'description', { max: 5000 });
};

module.exports = {
  allowedTripFields,
  buildTripPayload,
  normalizeTripCode,
  validateTripPayload,
};
