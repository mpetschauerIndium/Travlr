const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { normalizeLoginPayload, normalizeRegisterPayload } = require('../app_api/utils/auth-payload');
const { normalizeSeedTrips } = require('../app_api/utils/trip-code');
const { buildTripIdentityQuery, normalizeTripIdentifier } = require('../app_api/utils/trip-identity');
const { buildTripPayload } = require('../app_api/utils/trip-payload');

const validTripPayload = {
  name: 'Gale Reef',
  code: 'gale-reef',
  length: '7',
  start: '2026-06-15',
  resort: 'Emerald Bay',
  perPerson: '899',
  image: '/images/reef1.jpg',
  description: 'Beautiful reef with amazing views.',
};

describe('MongoDB request validation helpers', () => {
  it('normalizes valid trip payloads before persistence', () => {
    const payload = buildTripPayload(validTripPayload);

    assert.equal(payload.code, 'GALE-REEF');
    assert.equal(payload.length, 7);
    assert.equal(payload.perPerson, 899);
    assert.equal(payload.start instanceof Date, true);
  });

  it('rejects missing required trip fields, unknown fields, and unsafe values', () => {
    assert.throws(() => buildTripPayload({ ...validTripPayload, name: '' }), /name is required/);
    assert.throws(() => buildTripPayload({ ...validTripPayload, extra: true }), /unsupported fields/);
    assert.throws(() => buildTripPayload({ ...validTripPayload, code: { $ne: '' } }), /code must be a string/);
    assert.throws(() => buildTripPayload({ ...validTripPayload, start: 'not-a-date' }), /valid date/);
    assert.throws(() => buildTripPayload({ ...validTripPayload, image: 'javascript:alert(1)' }), /invalid format/);
  });

  it('builds safe trip identity queries', () => {
    const codeQuery = buildTripIdentityQuery('gale-reef');
    const idQuery = buildTripIdentityQuery('507f1f77bcf86cd799439011');

    assert.deepEqual(codeQuery, { code: 'GALE-REEF' });
    assert.equal(idQuery._id.toString(), '507f1f77bcf86cd799439011');
    assert.equal(Object.hasOwn(codeQuery, '$or'), false);
  });

  it('rejects invalid ObjectIds and injected trip identifiers', () => {
    assert.throws(() => normalizeTripIdentifier('507f1f77bcf86cd79943901z'), /valid MongoDB ObjectId/);
    assert.throws(() => normalizeTripIdentifier('{"$ne":""}'), /invalid format/);
  });

  it('normalizes auth payloads and rejects NoSQL injection shapes', () => {
    const registerPayload = normalizeRegisterPayload({
      name: 'Admin User',
      username: 'ADMIN.USER',
      password: 'password',
    });

    assert.equal(registerPayload.username, 'admin.user');
    assert.throws(
      () => normalizeLoginPayload({ username: { $ne: '' }, password: 'password' }),
      /username must be a string/
    );
    assert.throws(
      () => normalizeRegisterPayload({ name: 'Admin User', username: 'admin', password: 'short' }),
      /password must be at least 8 characters/
    );
  });

  it('generates valid unique trip codes for seed records that omit them', () => {
    const seedTrips = normalizeSeedTrips([
      { name: 'Gale Reef' },
      { name: 'Gale Reef' },
      { name: 'Claire Reef', code: null },
    ]);

    assert.deepEqual(
      seedTrips.map((trip) => trip.code),
      ['GALE-REEF', 'GALE-REEF-1', 'CLAIRE-REEF']
    );
  });
});
