const crypto = require('crypto');
const mongoose = require('mongoose');
const { usernamePattern } = require('../utils/auth-rules');

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => {
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return { salt, hash };
};

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 64,
      match: [usernamePattern, 'Username may only contain letters, numbers, periods, underscores, and hyphens'],
    },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    hash: { type: String, required: true, select: false },
    salt: { type: String, required: true, select: false },
  },
  {
    strict: 'throw',
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.hash;
        delete ret.salt;
        return ret;
      },
    },
    toObject: {
      transform: (_doc, ret) => {
        delete ret.hash;
        delete ret.salt;
        return ret;
      },
    },
  }
);

userSchema.index({ username: 1 }, { unique: true });

/**
 * Stores salted password material only. Plaintext passwords are never persisted.
 */
userSchema.methods.setPassword = function setPassword(password) {
  const { salt, hash } = hashPassword(password);
  this.salt = salt;
  this.hash = hash;
};

userSchema.methods.validPassword = function validPassword(password) {
  if (!password || !this.hash || !this.salt) {
    return false;
  }

  const { hash } = hashPassword(password, this.salt);
  const storedHash = Buffer.from(this.hash, 'hex');
  const candidateHash = Buffer.from(hash, 'hex');

  return storedHash.length === candidateHash.length && crypto.timingSafeEqual(storedHash, candidateHash);
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
