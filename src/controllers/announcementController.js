const { Announcement, User } = require('../models');
const { getPagination, buildPageInfo } = require('../utils/paginate');
const { Op } = require('sequelize');

async function index(req, res, next) {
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

    const { rows: announcements, count } = await Announcement.findAndCountAll({
      where,
      include: [{ model: User, as: 'author' }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    let canManage = false;
    if (req.session.user) {
      const { Membership } = require('../models');
      const membership = await Membership.findOne({
        where: { userId: req.session.user.id, communityId: req.community.id }
      });
      canManage = !!membership && ['owner', 'admin'].includes(membership.role);
    }

    res.render('announcements/index', {
      title: 'Announcements',
      community: req.community,
      announcements,
      canManage,
      pageInfo: buildPageInfo(page, limit, count),
      q
    });
  } catch (err) {
    next(err);
  }
}


function showNewForm(req, res) {
  res.render('announcements/new', { title: 'New Announcement', community: req.community });
}

async function create(req, res, next) {
  try {
    const { title, body } = req.body;
    await Announcement.create({
      title,
      body,
      communityId: req.community.id,
      authorId: req.session.user.id
    });
    req.flash('success', 'Announcement posted.');
    res.redirect(`/communities/${req.community.slug}/announcements`);
  } catch (err) {
    next(err);
  }
}

async function destroy(req, res, next) {
  try {
    const announcement = await Announcement.findOne({
      where: { id: req.params.announcementId, communityId: req.community.id }
    });
    if (!announcement) return res.status(404).send('Announcement not found');

    await announcement.destroy();
    req.flash('success', 'Announcement deleted.');
    res.redirect(`/communities/${req.community.slug}/announcements`);
  } catch (err) {
    next(err);
  }
}

module.exports = { index, showNewForm, create, destroy };