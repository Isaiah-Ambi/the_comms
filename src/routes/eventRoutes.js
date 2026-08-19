const express = require('express');
const router = express.Router({ mergeParams: true });
const eventController = require('../controllers/eventController');
const { requireAuth, requireMembership } = require('../middleware/auth');

router.get('/', eventController.index);
router.get('/new', requireAuth, requireMembership, eventController.showNewForm);
router.post('/', requireAuth, requireMembership, eventController.create);
router.post('/:eventId/rsvp', requireAuth, requireMembership, eventController.rsvp);
router.post('/:eventId/cancel-rsvp', requireAuth, requireMembership, eventController.cancelRsvp);

module.exports = router;