const mongoose = require('mongoose');

const { connectToDatabase } = require('./app_api/models/db');
const User = require('./app_api/models/users');

const resetAdminPassword = async () => {
  await connectToDatabase();

  const user = await User.findOne({ username: 'admin' }).exec();

  if (!user) {
    throw new Error('Admin user not found.');
  }

  user.setPassword('abc123');
  await user.save();

  console.log('Admin password reset successfully.');
};

const main = async () => {
  try {
    await resetAdminPassword();
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
