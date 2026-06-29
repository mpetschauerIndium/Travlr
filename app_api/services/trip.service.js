const Trip = require('../models/trips');
const { buildPaginationMetadata, defaultPage, defaultPageSize } = require('../utils/pagination');
const { buildTripIdentityQuery } = require('../utils/trip-identity');

const tripSortOrder = { start: 1, name: 1 };

const buildPagedTripQuery = ({ lean, page, pageSize }) => {
  const query = Trip.find({})
    .sort(tripSortOrder)
    .skip((page - 1) * pageSize)
    .limit(pageSize);

  return lean ? query.lean().exec() : query.exec();
};

const listTrips = async ({ lean = false, pagination, includePagination = false } = {}) => {
  const page = pagination?.page || defaultPage;
  const pageSize = pagination?.pageSize || defaultPageSize;

  const tripsQuery = buildPagedTripQuery({ lean, page, pageSize });

  if (!includePagination) {
    return tripsQuery;
  }

  const [trips, total] = await Promise.all([tripsQuery, Trip.countDocuments({}).exec()]);

  return {
    trips,
    pagination: buildPaginationMetadata({ page, pageSize }, total),
  };
};

const findTripByIdentifier = (identifier, { lean = false } = {}) => {
  const query = Trip.findOne(buildTripIdentityQuery(identifier));
  return lean ? query.lean().exec() : query.exec();
};

const createTrip = async (payload) => {
  console.log(`[trips] creating trip code=${payload.code}`);
  const trip = await Trip.create(payload);
  console.log(`[trips] created trip code=${trip.code} id=${trip._id}`);
  return trip;
};

const updateTripByCode = async (code, payload) => {
  console.log(`[trips] updating trip code=${code}`);
  const trip = await Trip.findOneAndUpdate(buildTripIdentityQuery(code), { $set: payload }, {
    context: 'query',
    new: true,
    runValidators: true,
  }).exec();
  console.log(`[trips] update ${trip ? 'succeeded' : 'missed'} code=${code}`);
  return trip;
};

const deleteTripByCode = async (code) => {
  console.log(`[trips] deleting trip code=${code}`);
  const trip = await Trip.findOneAndDelete(buildTripIdentityQuery(code)).exec();
  console.log(`[trips] delete ${trip ? 'succeeded' : 'missed'} code=${code}`);
  return trip;
};

module.exports = {
  buildTripIdentityQuery,
  findTripByIdentifier,
  findTripByCode: findTripByIdentifier,
  listTrips,
  createTrip,
  updateTripByCode,
  deleteTripByCode,
};
