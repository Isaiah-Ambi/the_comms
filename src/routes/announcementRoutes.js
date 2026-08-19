const express = require('express');
const router = express.Router({ mergeParams: true });
const announcementController = require('../controllers/announcementController');
const { requireAuth, requireCommunityAdmin } = require('../middleware/auth');

router.get('/', announcementController.index);
router.get('/new', requireAuth, requireCommunityAdmin, announcementController.showNewForm);
router.post('/', requireAuth, requireCommunityAdmin, announcementController.create);
router.delete('/:announcementId', requireAuth, requireCommunityAdmin, announcementController.destroy);

module.exports = router;