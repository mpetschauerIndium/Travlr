const mongoose = require('mongoose');
const { safeImagePattern, tripCodePattern } = require('../utils/trip-rules');

const tripSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      minlength: 2,
      maxlength: 40,
      match: [tripCodePattern, 'Trip code may only contain letters, numbers, and hyphens'],
    },
    length: {
      type: Number,
      required: true,
      min: 1,
      max: 365,
      validate: {
        validator: Number.isInteger,
        message: 'Trip length must be a whole number',
      },
    },
    start: {
      type: Date,
      required: true,
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.valueOf()),
        message: 'Start date must be valid',
      },
    },
    resort: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    perPerson: { type: Number, required: true, min: 0, max: 100000 },
    image: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
      match: [safeImagePattern, 'Trip image must not use an unsafe URI scheme'],
    },
    description: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
  },
  {
    collection: 'trips',
    strict: 'throw',
    timestamps: true,
    versionKey: false,
  }
);

tripSchema.index({ code: 1 }, { unique: true });
tripSchema.index({ start: 1, name: 1 });

module.exports = mongoose.models.Trip || mongoose.model('Trip', tripSchema);
