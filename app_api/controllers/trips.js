const tripService = require('../services/trip.service');
const { notFound } = require('../utils/app-error');
const { sendJson, sendError } = require('../utils/http');
const { parsePagination, setPaginationHeaders } = require('../utils/pagination');
const { normalizeTripIdentifier } = require('../utils/trip-identity');
const { buildTripPayload, validateTripPayload } = require('../utils/trip-payload');

const fallbackTripImage = 'assets/images/reef1.jpg';

const serializeTrip = (trip) => {
  const rawTrip = typeof trip.toObject === 'function' ? trip.toObject() : trip;
  const id = rawTrip._id?.toString() ?? '';
  const startDate = rawTrip.start ? new Date(rawTrip.start) : null;

  return {
    _id: id,
    name: rawTrip.name || 'Untitled Trip',
    code: rawTrip.code || id,
    length: Number(rawTrip.length ?? 1),
    start: startDate && !Number.isNaN(startDate.getTime()) ? startDate.toISOString() : '',
    resort: rawTrip.resort || 'Unassigned Resort',
    perPerson: Number(rawTrip.perPerson ?? 0),
    image: rawTrip.image || fallbackTripImage,
    description: rawTrip.description || '',
  };
};

const readTrips = async (req, res) => {
  try {
    const pagination = parsePagination(req.query);
    const { trips, pagination: metadata } = await tripService.listTrips({
      includePagination: true,
      lean: true,
      pagination,
    });

    setPaginationHeaders(res, metadata);
    console.log(`[trips] read ${trips.length} trips`);
    return sendJson(res, 200, trips.map(serializeTrip));
  } catch (err) {
    console.error('[trips] read failed:', err.message);
    return sendError(res, err, 500, 'Unable to read trips');
  }
};

const readTrip = async (req, res) => {
  try {
    const tripIdentifier = normalizeTripIdentifier(req.params.tripCode);
    const trip = await tripService.findTripByIdentifier(tripIdentifier, { lean: true });

    if (!trip) {
      throw notFound('tripCode not found');
    }

    return sendJson(res, 200, serializeTrip(trip));
  } catch (err) {
    console.error(`[trips] read failed code=${req.params.tripCode}:`, err.message);
    return sendError(res, err, 500, 'Unable to read trip');
  }
};

const createTrip = async (req, res) => {
  try {
    const payload = buildTripPayload(req.body);
    validateTripPayload(payload);

    const trip = await tripService.createTrip(payload);
    return sendJson(res, 201, serializeTrip(trip));
  } catch (err) {
    console.error('[trips] create failed:', err.message);
    return sendError(res, err, 500, 'Unable to create trip');
  }
};

const updateTrip = async (req, res) => {
  try {
    const tripIdentifier = normalizeTripIdentifier(req.params.tripCode);
    const payload = buildTripPayload(req.body);
    validateTripPayload(payload);

    const trip = await tripService.updateTripByCode(tripIdentifier, payload);

    if (!trip) {
      throw notFound('tripCode not found');
    }

    return sendJson(res, 200, serializeTrip(trip));
  } catch (err) {
    console.error(`[trips] update failed code=${req.params.tripCode}:`, err.message);
    return sendError(res, err, 500, 'Unable to update trip');
  }
};

const deleteTrip = async (req, res) => {
  try {
    const tripIdentifier = normalizeTripIdentifier(req.params.tripCode);
    const trip = await tripService.deleteTripByCode(tripIdentifier);

    if (!trip) {
      throw notFound('tripCode not found');
    }

    return sendJson(res, 204);
  } catch (err) {
    console.error(`[trips] delete failed code=${req.params.tripCode}:`, err.message);
    return sendError(res, err, 500, 'Unable to delete trip');
  }
};

module.exports = {
  readTrips,
  readTrip,
  createTrip,
  updateTrip,
  deleteTrip,
};
