const { Membership } = require('../models');

function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.flash('error', 'Please log in to continue.');
    return res.redirect('/auth/login');
  }
  next();
}

async function requireCommunityAdmin(req, res, next) {
  try {
    const membership = await Membership.findOne({
      where: { userId: req.session.user.id, communityId: req.community.id }
    });
    if (!membership || !['owner', 'admin'].includes(membership.role)) {
      req.flash('error', 'You do not have permission to do that.');
      return res.redirect(`/communities/${req.community.slug}`);
    }
    next();
  } catch (err) {
    next(err);
  }
}

function requireCommunityOwner(req, res, next) {
  if (req.community.ownerId !== req.session.user.id) {
    req.flash('error', 'Only the community owner can do that.');
    return res.redirect(`/communities/${req.community.slug}`);
  }
  next();
}

async function requireMembership(req, res, next) {
  const { Membership } = require('../models');
  const membership = await Membership.findOne({
    where: { userId: req.session.user.id, communityId: req.community.id }
  });
  if (!membership) {
    req.flash('error', 'You must be a member of this community to do that.');
    return res.redirect(`/communities/${req.community.slug}`);
  }
  next();
}

module.exports = { requireAuth, requireCommunityAdmin, requireCommunityOwner, requireMembership };