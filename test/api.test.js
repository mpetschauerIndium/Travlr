const assert = require('node:assert/strict');
const { afterEach, beforeEach, describe, it } = require('node:test');
const express = require('express');

const { unauthorized } = require('../app_api/utils/app-error');
const { normalizeLoginPayload, normalizeRegisterPayload } = require('../app_api/utils/auth-payload');
const { createToken } = require('../app_api/utils/token');

const validTripPayload = {
  name: 'Gale Reef',
  code: 'GALE-REEF',
  length: 7,
  start: '2026-06-15',
  resort: 'Emerald Bay',
  perPerson: 899,
  image: '/images/reef1.jpg',
  description: 'Beautiful reef with amazing views.',
};

const adminToken = () =>
  createToken({
    _id: '507f1f77bcf86cd799439011',
    username: 'admin',
    name: 'Admin User',
  });

const createTripStore = () => {
  const trips = [
    {
      _id: '507f1f77bcf86cd799439011',
      ...validTripPayload,
      start: new Date(validTripPayload.start),
    },
  ];

  const findByIdentifier = (identifier) => {
    if (identifier.type === 'objectId') {
      return trips.find((trip) => trip._id === identifier.value.toString()) || null;
    }

    return trips.find((trip) => trip.code === identifier.value) || null;
  };

  return {
    async listTrips({ pagination, includePagination }) {
      const page = pagination?.page || 1;
      const pageSize = pagination?.pageSize || 50;
      const start = (page - 1) * pageSize;
      const pagedTrips = trips.slice(start, start + pageSize);

      if (!includePagination) {
        return pagedTrips;
      }

      return {
        trips: pagedTrips,
        pagination: {
          page,
          pageSize,
          total: trips.length,
          totalPages: Math.max(1, Math.ceil(trips.length / pageSize)),
        },
      };
    },

    async findTripByIdentifier(identifier) {
      return findByIdentifier(identifier);
    },

    async createTrip(payload) {
      if (trips.some((trip) => trip.code === payload.code)) {
        const err = new Error('duplicate key');
        err.code = 11000;
        err.keyPattern = { code: 1 };
        throw err;
      }

      const trip = {
        _id: '507f1f77bcf86cd799439012',
        ...payload,
      };
      trips.push(trip);
      return trip;
    },

    async updateTripByCode(identifier, payload) {
      const trip = findByIdentifier(identifier);
      if (!trip) {
        return null;
      }

      Object.assign(trip, payload);
      return trip;
    },

    async deleteTripByCode(identifier) {
      const trip = findByIdentifier(identifier);
      if (!trip) {
        return null;
      }

      trips.splice(trips.indexOf(trip), 1);
      return trip;
    },
  };
};

const createAuthService = () => ({
  async registerUser(body) {
    const payload = normalizeRegisterPayload(body);

    if (payload.username === 'existing') {
      const err = new Error('duplicate key');
      err.code = 11000;
      err.keyPattern = { username: 1 };
      throw err;
    }

    return {
      token: adminToken(),
      user: {
        name: payload.name,
        username: payload.username,
      },
    };
  },

  async loginUser(body) {
    const payload = normalizeLoginPayload(body);

    if (payload.username !== 'admin' || payload.password !== 'password') {
      throw unauthorized('invalid credentials');
    }

    return {
      token: adminToken(),
      user: {
        name: 'Admin User',
        username: 'admin',
      },
    };
  },
});

const modulePaths = [
  '../app',
  '../app_api/routes',
  '../app_api/controllers/trips',
  '../app_api/controllers/authentication',
  '../app_api/services/trip.service',
  '../app_api/services/auth.service',
  '../app_api/models/db',
  '../app_server/controllers/main',
  '../app_server/routes',
];

const clearAppModules = () => {
  for (const modulePath of modulePaths) {
    delete require.cache[require.resolve(modulePath)];
  }
};

const installModuleStub = (modulePath, exports) => {
  const resolvedPath = require.resolve(modulePath);
  require.cache[resolvedPath] = {
    id: resolvedPath,
    filename: resolvedPath,
    loaded: true,
    exports,
  };
};

const createTestServer = async () => {
  clearAppModules();
  installModuleStub('../app_api/services/trip.service', createTripStore());
  installModuleStub('../app_api/services/auth.service', createAuthService());
  installModuleStub('../app_api/models/db', {
    connectToDatabase: async () => undefined,
    dbURI: 'mongodb://test/travlr',
    isDatabaseConnected: () => true,
  });

  const { createApp } = require('../app');
  const app = createApp({
    databaseConnector: async () => undefined,
    mainRouter: express.Router(),
  });

  const server = await new Promise((resolve) => {
    const listeningServer = app.listen(0, () => resolve(listeningServer));
  });

  return {
    baseUrl: `http://127.0.0.1:${server.address().port}/api`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};

const jsonRequest = (baseUrl, path, options = {}) =>
  fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

describe('Travlr API endpoints', () => {
  let server;

  beforeEach(async () => {
    server = await createTestServer();
  });

  afterEach(async () => {
    await server.close();
    clearAppModules();
  });

  it('registers users without returning sensitive password material', async () => {
    const response = await jsonRequest(server.baseUrl, '/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Admin User',
        username: 'admin',
        password: 'password',
      }),
    });

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(typeof body.token, 'string');
    assert.deepEqual(body.user, { name: 'Admin User', username: 'admin' });
    assert.equal(Object.hasOwn(body, 'hash'), false);
    assert.equal(Object.hasOwn(body, 'salt'), false);
  });

  it('returns auth validation failures for registration', async () => {
    const response = await jsonRequest(server.baseUrl, '/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Admin User',
        username: { $ne: '' },
        password: 'password',
      }),
    });

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.match(body.message, /username must be a string/);
  });

  it('logs in users and rejects bad credentials', async () => {
    const success = await jsonRequest(server.baseUrl, '/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'admin', password: 'password' }),
    });
    const successBody = await success.json();

    assert.equal(success.status, 200);
    assert.equal(typeof successBody.token, 'string');
    assert.deepEqual(successBody.user, { name: 'Admin User', username: 'admin' });

    const failure = await jsonRequest(server.baseUrl, '/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'admin', password: 'wrong-password' }),
    });
    const failureBody = await failure.json();

    assert.equal(failure.status, 401);
    assert.equal(failureBody.message, 'invalid credentials');
  });

  it('lists trips with pagination headers', async () => {
    const response = await jsonRequest(server.baseUrl, '/trips?page=1&pageSize=1');
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-page'), '1');
    assert.equal(response.headers.get('x-page-size'), '1');
    assert.equal(response.headers.get('x-total-count'), '1');
    assert.equal(body.length, 1);
    assert.equal(body[0].code, 'GALE-REEF');
  });

  it('rejects invalid pagination before querying trips', async () => {
    const response = await jsonRequest(server.baseUrl, '/trips?page=0');
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.match(body.message, /page must be at least 1/);
  });

  it('reads a trip by code and rejects invalid MongoDB ObjectIds', async () => {
    const success = await jsonRequest(server.baseUrl, '/trips/GALE-REEF');
    const successBody = await success.json();

    assert.equal(success.status, 200);
    assert.equal(successBody.code, 'GALE-REEF');

    const invalidObjectId = await jsonRequest(server.baseUrl, '/trips/507f1f77bcf86cd79943901z');
    const invalidBody = await invalidObjectId.json();

    assert.equal(invalidObjectId.status, 400);
    assert.match(invalidBody.message, /valid MongoDB ObjectId/);
  });

  it('returns not found for missing trips', async () => {
    const response = await jsonRequest(server.baseUrl, '/trips/MISSING-TRIP');
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.message, 'tripCode not found');
  });

  it('creates trips only when authenticated and valid', async () => {
    const unauthenticated = await jsonRequest(server.baseUrl, '/trips', {
      method: 'POST',
      body: JSON.stringify(validTripPayload),
    });

    assert.equal(unauthenticated.status, 401);

    const response = await jsonRequest(server.baseUrl, '/trips', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify({
        ...validTripPayload,
        name: 'Claire Reef',
        code: 'claire-reef',
      }),
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.code, 'CLAIRE-REEF');
  });

  it('rejects invalid trip creates and duplicates', async () => {
    const invalid = await jsonRequest(server.baseUrl, '/trips', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify({
        ...validTripPayload,
        code: { $ne: '' },
      }),
    });
    const invalidBody = await invalid.json();

    assert.equal(invalid.status, 400);
    assert.match(invalidBody.message, /code must be a string/);

    const duplicate = await jsonRequest(server.baseUrl, '/trips', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify(validTripPayload),
    });
    const duplicateBody = await duplicate.json();

    assert.equal(duplicate.status, 409);
    assert.match(duplicateBody.message, /code already exists/);
  });

  it('updates trips only when authenticated and valid', async () => {
    const unauthenticated = await jsonRequest(server.baseUrl, '/trips/GALE-REEF', {
      method: 'PUT',
      body: JSON.stringify(validTripPayload),
    });

    assert.equal(unauthenticated.status, 401);

    const response = await jsonRequest(server.baseUrl, '/trips/GALE-REEF', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify({
        ...validTripPayload,
        name: 'Updated Gale Reef',
        perPerson: 999,
      }),
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.name, 'Updated Gale Reef');
    assert.equal(body.perPerson, 999);
  });

  it('returns validation and not-found failures for updates', async () => {
    const invalid = await jsonRequest(server.baseUrl, '/trips/GALE-REEF', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify({
        ...validTripPayload,
        length: 0,
      }),
    });
    const invalidBody = await invalid.json();

    assert.equal(invalid.status, 400);
    assert.match(invalidBody.message, /length must be at least 1/);

    const missing = await jsonRequest(server.baseUrl, '/trips/MISSING-TRIP', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken()}` },
      body: JSON.stringify(validTripPayload),
    });
    const missingBody = await missing.json();

    assert.equal(missing.status, 404);
    assert.equal(missingBody.message, 'tripCode not found');
  });

  it('deletes trips only when authenticated and validates identifiers', async () => {
    const unauthenticated = await jsonRequest(server.baseUrl, '/trips/GALE-REEF', {
      method: 'DELETE',
    });

    assert.equal(unauthenticated.status, 401);

    const invalidObjectId = await jsonRequest(server.baseUrl, '/trips/507f1f77bcf86cd79943901z', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken()}` },
    });
    const invalidBody = await invalidObjectId.json();

    assert.equal(invalidObjectId.status, 400);
    assert.match(invalidBody.message, /valid MongoDB ObjectId/);

    const deleted = await jsonRequest(server.baseUrl, '/trips/GALE-REEF', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken()}` },
    });

    assert.equal(deleted.status, 204);

    const missing = await jsonRequest(server.baseUrl, '/trips/GALE-REEF');
    const missingBody = await missing.json();

    assert.equal(missing.status, 404);
    assert.equal(missingBody.message, 'tripCode not found');
  });

  it('returns not found for missing deletes', async () => {
    const response = await jsonRequest(server.baseUrl, '/trips/MISSING-TRIP', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken()}` },
    });
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.message, 'tripCode not found');
  });
});
