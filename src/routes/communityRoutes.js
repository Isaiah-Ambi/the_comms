const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');
const { requireAuth, requireCommunityAdmin, requireCommunityOwner } = require('../middleware/auth');
const postRoutes = require('./postRoutes');
const eventRoutes = require('./eventRoutes');
const announcementRoutes = require('./announcementRoutes');

router.get('/', communityController.index);
router.get('/new', requireAuth, communityController.showNewForm);
router.post('/', requireAuth, communityController.create);

router.use('/:slug', communityController.loadCommunity);
router.use('/:slug/posts', postRoutes);

router.use('/:slug/events', eventRoutes);
router.use('/:slug/announcements', announcementRoutes);

router.get('/:slug', communityController.show);
router.post('/:slug/join', requireAuth, communityController.join);
router.post('/:slug/leave', requireAuth, communityController.leave);
router.get('/:slug/edit', requireAuth, requireCommunityAdmin, communityController.showEditForm);
router.get('/:slug/transfer', requireAuth, requireCommunityOwner, communityController.showTransferForm);
router.post('/:slug/transfer', requireAuth, requireCommunityOwner, communityController.transferOwnership);
router.put('/:slug', requireAuth, requireCommunityAdmin, communityController.update);
router.delete('/:slug', requireAuth, requireCommunityAdmin, communityController.destroy);


module.exports = router;