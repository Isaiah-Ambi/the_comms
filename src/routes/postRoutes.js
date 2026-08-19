const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams lets us read :slug from the parent router
const postController = require('../controllers/postController');
const { requireAuth } = require('../middleware/auth');

router.post('/', requireAuth, postController.create);
router.get('/:postId/edit', requireAuth, postController.loadPost, postController.showEditForm);
router.put('/:postId', requireAuth, postController.loadPost, postController.update);
router.delete('/:postId', requireAuth, postController.destroy);

module.exports = router;