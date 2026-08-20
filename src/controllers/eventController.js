const { Event, User, EventRsvp } = require('../models');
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
        { description: { [Op.iLike]: `%${q}%` } }
      ];
    }

    const { rows: events, count } = await Event.findAndCountAll({
      where,
      include: [{ model: User, as: 'organizer' }],
      order: [['startsAt', 'ASC']],
      limit,
      offset
    });

    const eventsWithRsvp = await Promise.all(
      events.map(async (event) => {
        const attendeeCount = await EventRsvp.count({ where: { eventId: event.id } });
        const isGoing = req.session.user
          ? !!(await EventRsvp.findOne({ where: { eventId: event.id, userId: req.session.user.id } }))
          : false;
        return { event, attendeeCount, isGoing };
      })
    );

    res.render('events/index', {
      title: 'Events',
      community: req.community,
      eventsWithRsvp,
      pageInfo: buildPageInfo(page, limit, count),
      q
    });
  } catch (err) {
    next(err);
  }
}

function showNewForm(req, res) {
  res.render('events/new', { title: 'New Event', community: req.community });
}

async function create(req, res, next) {
  try {
    const { title, description, startsAt } = req.body;
    await Event.create({
      title,
      description,
      startsAt,
      communityId: req.community.id,
      organizerId: req.session.user.id
    });
    req.flash('success', 'Event created.');
    res.redirect(`/communities/${req.community.slug}/events`);
  } catch (err) {
    next(err);
  }
}

async function rsvp(req, res, next) {
  try {
    const event = await Event.findOne({ where: { id: req.params.eventId, communityId: req.community.id } });
    if (!event) return res.status(404).send('Event not found');

    await EventRsvp.findOrCreate({
      where: { userId: req.session.user.id, eventId: event.id }
    });

    const attendeeCount = await EventRsvp.count({ where: { eventId: event.id } });

    if (req.headers['hx-request']) {
      return res.render('partials/rsvp-button', {
        community: req.community,
        event,
        isGoing: true,
        attendeeCount,
        layout: false
      });
    }
    res.redirect(`/communities/${req.community.slug}/events`);
  } catch (err) {
    next(err);
  }
}

async function cancelRsvp(req, res, next) {
  try {
    const event = await Event.findOne({ where: { id: req.params.eventId, communityId: req.community.id } });
    if (!event) return res.status(404).send('Event not found');

    await EventRsvp.destroy({ where: { userId: req.session.user.id, eventId: event.id } });

    const attendeeCount = await EventRsvp.count({ where: { eventId: event.id } });

    if (req.headers['hx-request']) {
      return res.render('partials/rsvp-button', {
        community: req.community,
        event,
        isGoing: false,
        attendeeCount,
        layout: false
      });
    }
    res.redirect(`/communities/${req.community.slug}/events`);
  } catch (err) {
    next(err);
  }
}

module.exports = { index, showNewForm, create, rsvp, cancelRsvp };