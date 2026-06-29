const { tripCodePattern } = require('./trip-rules');

const fallbackTripCodePrefix = 'TRIP';

const slugifyTripCode = (value) =>
  String(value || fallbackTripCodePrefix)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);

const buildUniqueTripCode = (trip, index, usedCodes) => {
  const baseCode = slugifyTripCode(trip.code || trip.name || `${fallbackTripCodePrefix}-${index + 1}`) || fallbackTripCodePrefix;
  let candidate = baseCode;
  let suffix = 1;

  while (usedCodes.has(candidate) || !tripCodePattern.test(candidate)) {
    const suffixText = `-${suffix}`;
    candidate = `${baseCode.slice(0, 40 - suffixText.length)}${suffixText}`;
    suffix += 1;
  }

  usedCodes.add(candidate);
  return candidate;
};

const normalizeSeedTrips = (trips) => {
  const usedCodes = new Set();

  return trips.map((trip, index) => ({
    ...trip,
    code: buildUniqueTripCode(trip, index, usedCodes),
  }));
};

module.exports = {
  buildUniqueTripCode,
  normalizeSeedTrips,
  slugifyTripCode,
};
