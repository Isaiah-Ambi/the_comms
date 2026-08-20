const { Community, Membership, User, Post } = require('../models');
const { getPagination, buildPageInfo } = require('../utils/paginate');
const { Op } = require('sequelize');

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
    const { page, limit, offset } = getPagination(req);
    const q = (req.query.q || '').trim();

    const where = q ? { name: { [Op.iLike]: `%${q}%` } } : {};

    const { rows: communities, count } = await Community.findAndCountAll({
      where,
      include: [{ model: User, as: 'owner' }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    res.render('communities/index', {
      title: 'Communities',
      communities,
      pageInfo: buildPageInfo(page, limit, count),
      q
    });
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
    const { page, limit, offset } = getPagination(req);
    const q = (req.query.q || '').trim();

    const where = { communityId: req.community.id };
    if (q) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${q}%` } },
        { body: { [Op.iLike]: `%${q}%` } }
      ];
    }

    const { rows: posts, count } = await Post.findAndCountAll({
      where,
      include: [{ model: User, as: 'author' }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    const myMembership = req.session.user
      ? await Membership.findOne({ where: { userId: req.session.user.id, communityId: req.community.id } })
      : null;
    
    const canManage = !!myMembership && ['owner', 'admin'].includes(myMembership.role);

    res.render('communities/show', {
      title: req.community.name,
      community: req.community,
      posts,
      myMembership,
      pageInfo: buildPageInfo(page, limit, count),
      canManage,
      q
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
    if (req.community.ownerId === req.session.user.id) {
      req.flash('error', 'Transfer ownership before leaving this community.');
      return res.redirect(`/communities/${req.community.slug}`);
    }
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

async function showTransferForm(req, res, next) {
  try {
    const members = await req.community.getMembers({
      where: { id: { [require('sequelize').Op.ne]: req.session.user.id } }
    });
    res.render('communities/transfer', { title: 'Transfer Ownership', community: req.community, members });
  } catch (err) {
    next(err);
  }
}

async function transferOwnership(req, res, next) {
  try {
    const { newOwnerId } = req.body;

    const newOwnerMembership = await Membership.findOne({
      where: { userId: newOwnerId, communityId: req.community.id }
    });
    if (!newOwnerMembership) {
      req.flash('error', 'That user is not a member of this community.');
      return res.redirect(`/communities/${req.community.slug}/transfer`);
    }

    await req.community.update({ ownerId: newOwnerId });
    await newOwnerMembership.update({ role: 'owner' });
    await Membership.update(
      { role: 'admin' },
      { where: { userId: req.session.user.id, communityId: req.community.id } }
    );

    req.flash('success', 'Ownership transferred.');
    res.redirect(`/communities/${req.community.slug}`);
  } catch (err) {
    next(err);
  }
}

module.exports = { loadCommunity, index, showNewForm, create, show, join, leave, showEditForm, update, destroy, showTransferForm, transferOwnership };