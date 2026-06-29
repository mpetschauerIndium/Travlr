const User = require('../models/users');
const { createToken } = require('../utils/token');
const { conflict, unauthorized } = require('../utils/app-error');
const { normalizeLoginPayload, normalizeRegisterPayload } = require('../utils/auth-payload');

const publicUser = (user) => ({
  name: user.name,
  username: user.username,
});

const buildAuthResponse = (user) => ({
  token: createToken({
    _id: user._id,
    username: user.username,
    name: user.name,
  }),
  user: publicUser(user),
});

const registerUser = async (body) => {
  const { name, username, password } = normalizeRegisterPayload(body);
  const user = new User({ name, username });
  user.setPassword(password);

  try {
    await user.save();
  } catch (err) {
    if (err?.code === 11000) {
      throw conflict('username already exists');
    }

    throw err;
  }

  return buildAuthResponse(user);
};

const loginUser = async (body) => {
  const { username, password } = normalizeLoginPayload(body);
  const user = await User.findOne({ username }).select('+hash +salt').exec();

  if (!user || !user.validPassword(password)) {
    throw unauthorized('invalid credentials');
  }

  return buildAuthResponse(user);
};

module.exports = {
  registerUser,
  loginUser,
};
