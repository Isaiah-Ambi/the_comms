const { User } = require('../models');

async function showRegister(req, res) {
  res.render('auth/register', { title: 'Register' });
}

async function register(req, res, next) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      req.flash('error', 'All fields are required.');
      return res.redirect('/auth/register');
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      req.flash('error', 'Email already in use.');
      return res.redirect('/auth/register');
    }

    const user = await User.create({ username, email, passwordHash: password });
    req.session.user = { id: user.id, username: user.username, email: user.email };
    req.flash('success', `Welcome, ${user.username}!`);
    res.redirect('/communities');
  } catch (err) {
    next(err);
  }
}

async function showLogin(req, res) {
  res.render('auth/login', { title: 'Log In' });
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user || !(await user.checkPassword(password))) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }

    req.session.user = { id: user.id, username: user.username, email: user.email };
    req.flash('success', `Welcome back, ${user.username}!`);
    res.redirect('/communities');
  } catch (err) {
    next(err);
  }
}

function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.redirect('/auth/login');
  });
}

module.exports = { showRegister, register, showLogin, login, logout };