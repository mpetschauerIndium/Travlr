const express = require('express');
const router = express.Router();
const tripController = require('../controllers/trips');
const authController = require('../controllers/authentication');
const auth = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);

router.route('/trips').get(tripController.readTrips).post(auth, tripController.createTrip);

router
  .route('/trips/:tripCode')
  .get(tripController.readTrip)
  .put(auth, tripController.updateTrip)
  .delete(auth, tripController.deleteTrip);

module.exports = router;
