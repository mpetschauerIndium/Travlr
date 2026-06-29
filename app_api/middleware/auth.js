const { verifyToken } = require('../utils/token');

const getBearerToken = (authHeader = '') => {
  const [scheme, token, extra] = authHeader.trim().split(/\s+/);
  return !extra && scheme === 'Bearer' && token ? token : '';
};

const auth = (req, res, next) => {
  const token = getBearerToken(req.headers.authorization);

  if (!token) {
    return res.status(401).json({ message: 'Authorization token required' });
  }

  try {
    req.auth = verifyToken(token);
    return next();
  } catch (_err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = auth;
