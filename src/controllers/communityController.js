const { Community, Membership, User, Post } = require('../models');

async function loadCommunity(req, res, next) {
  try {
    const community = await Community.findOne({
      where: { slug: req.params.slug },
      include: [{ model: User, as: 'owner' }]
    });
    if (!community) return res.status(404).send('Community not found');
    req.community = community;
    next();
  } catch (err) {
    next(err);
  }
}

async function index(req, res, next) {
  try {
    const communities = await Community.findAll({
      include: [{ model: User, as: 'owner' }],
      order: [['createdAt', 'DESC']]
    });
    res.render('communities/index', { title: 'Communities', communities });
  } catch (err) {
    next(err);
  }
}

function showNewForm(req, res) {
  res.render('communities/new', { title: 'New Community' });
}

async function create(req, res, next) {
  try {
    const { name, description } = req.body;
    const community = await Community.create({ name, description, ownerId: req.session.user.id });
    await Membership.create({ userId: req.session.user.id, communityId: community.id, role: 'owner' });
    req.flash('success', `Community "${community.name}" created.`);
    res.redirect(`/communities/${community.slug}`);
  } catch (err) {
    next(err);
  }
}

async function show(req, res, next) {
  try {
    const posts = await Post.findAll({
      where: { communityId: req.community.id },
      include: [{ model: User, as: 'author' }],
      order: [['createdAt', 'DESC']]
    });
    const myMembership = req.session.user
      ? await Membership.findOne({ where: { userId: req.session.user.id, communityId: req.community.id } })
      : null;

    res.render('communities/show', {
      title: req.community.name,
      community: req.community,
      posts,
      myMembership
    });
  } catch (err) {
    next(err);
  }
}

async function join(req, res, next) {
  try {
    await Membership.findOrCreate({
      where: { userId: req.session.user.id, communityId: req.community.id },
      defaults: { role: 'member' }
    });
    res.redirect(`/communities/${req.community.slug}`);
  } catch (err) {
    next(err);
  }
}

async function leave(req, res, next) {
  try {
    await Membership.destroy({ where: { userId: req.session.user.id, communityId: req.community.id } });
    req.flash('success', 'You left the community.');
    res.redirect(`/communities/${req.community.slug}`);
  } catch (err) {
    next(err);
  }
}

function showEditForm(req, res) {
  res.render('communities/edit', { title: 'Edit Community', community: req.community });
}

async function update(req, res, next) {
  try {
    const { name, description } = req.body;
    await req.community.update({ name, description });
    req.flash('success', 'Community updated.');
    res.redirect(`/communities/${req.community.slug}`);
  } catch (err) {
    next(err);
  }
}

async function destroy(req, res, next) {
  try {
    await req.community.destroy();
    req.flash('success', 'Community deleted.');
    res.redirect('/communities');
  } catch (err) {
    next(err);
  }
}

module.exports = { loadCommunity, index, showNewForm, create, show, join, leave, showEditForm, update, destroy };