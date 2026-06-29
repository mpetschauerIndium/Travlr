const authService = require('../services/auth.service');
const { sendJson, sendError } = require('../utils/http');

const register = async (req, res) => {
  try {
    const authResponse = await authService.registerUser(req.body);
    return sendJson(res, 201, authResponse);
  } catch (err) {
    console.error('[auth] registration failed:', err.message);
    return sendError(res, err, 500, 'registration failed');
  }
};

const login = async (req, res) => {
  try {
    const authResponse = await authService.loginUser(req.body);
    return sendJson(res, 200, authResponse);
  } catch (err) {
    console.error('[auth] login failed:', err.message);
    return sendError(res, err, 500, 'login failed');
  }
};

module.exports = {
  register,
  login,
};
