const { Post, User, Membership } = require('../models');

async function create(req, res, next) {
  try {
    const { title, body } = req.body;

    const membership = await Membership.findOne({
      where: { userId: req.session.user.id, communityId: req.community.id }
    });
    if (!membership) {
      req.flash('error', 'You must join this community to post.');
      return res.redirect(`/communities/${req.community.slug}`);
    }

    const post = await Post.create({
      title,
      body,
      communityId: req.community.id,
      authorId: req.session.user.id
    });
    post.author = await User.findByPk(req.session.user.id);

    if (req.headers['hx-request']) {
      return res.render('partials/post', { post, community: req.community, layout: false });
    }
    res.redirect(`/communities/${req.community.slug}`);
  } catch (err) {
    next(err);
  }
}

async function destroy(req, res, next) {
  try {
    const post = await Post.findOne({ where: { id: req.params.postId, communityId: req.community.id } });
    if (!post) return res.status(404).send('Post not found');

    if (post.authorId !== req.session.user.id) {
      req.flash('error', 'You can only delete your own posts.');
      return res.redirect(`/communities/${req.community.slug}`);
    }

    await post.destroy();

    if (req.headers['hx-request']) {
      return res.status(200).send('');
    }
    res.redirect(`/communities/${req.community.slug}`);
  } catch (err) {
    next(err);
  }
}

async function loadPost(req, res, next) {
  try {
    const post = await Post.findOne({ where: { id: req.params.postId, communityId: req.community.id } });
    if (!post) return res.status(404).send('Post not found');
    if (post.authorId !== req.session.user.id) {
      req.flash('error', 'You can only edit your own posts.');
      return res.redirect(`/communities/${req.community.slug}`);
    }
    req.post = post;
    next();
  } catch (err) {
    next(err);
  }
}

function showEditForm(req, res) {
  res.render('posts/edit', { title: 'Edit Post', community: req.community, post: req.post });
}

async function update(req, res, next) {
  try {
    const { title, body } = req.body;
    await req.post.update({ title, body });
    req.post.author = await User.findByPk(req.session.user.id);

    if (req.headers['hx-request']) {
      return res.render('partials/post', { post: req.post, community: req.community, layout: false });
    }
    res.redirect(`/communities/${req.community.slug}`);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, destroy, loadPost, showEditForm, update };