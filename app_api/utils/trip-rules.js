const tripCodePattern = /^[A-Z0-9][A-Z0-9-]{1,39}$/;
const safeImagePattern = /^(?!javascript:)(?!data:).+/i;

module.exports = {
  safeImagePattern,
  tripCodePattern,
};
