const sequelize = require('../config/database');
const User = require('./user');
const Community = require('./community');
const Membership = require('./membership');
const Post = require('./post');

User.hasMany(Community, { foreignKey: 'ownerId', as: 'ownedCommunities' });
Community.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

User.belongsToMany(Community, {
  through: Membership,
  foreignKey: 'userId',
  otherKey: 'communityId',
  as: 'communities'
});
Community.belongsToMany(User, {
  through: Membership,
  foreignKey: 'communityId',
  otherKey: 'userId',
  as: 'members'
});

User.hasMany(Membership, { foreignKey: 'userId', as: 'memberships' });
Membership.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Community.hasMany(Membership, { foreignKey: 'communityId', as: 'memberships' });
Membership.belongsTo(Community, { foreignKey: 'communityId', as: 'community' });

Community.hasMany(Post, { foreignKey: 'communityId', as: 'posts', onDelete: 'CASCADE' });
Post.belongsTo(Community, { foreignKey: 'communityId', as: 'community' });

User.hasMany(Post, { foreignKey: 'authorId', as: 'posts' });
Post.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

module.exports = {
  sequelize,
  User,
  Community,
  Membership,
  Post
};