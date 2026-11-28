const { User, initUserModel } = require('./User');
const { Company, initCompanyModel } = require('./Company');
const { Job, initJobModel } = require('./Job');
const { Application, initApplicationModel } = require('./Application');
const { Post, initPostModel } = require('./Post');
const { PostLike, initPostLikeModel } = require('./PostLike');
const { PostComment, initPostCommentModel } = require('./PostComment');
const { ImportSource, initImportSourceModel, defaultImportSources } = require('./ImportSource');

const associateAll = () => {
  // User <-> Company (1 to 1 or 1 to many)
  User.hasOne(Company, { foreignKey: 'userId', as: 'companyProfile' });
  Company.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // Company <-> Job (1 to many)
  Company.hasMany(Job, { foreignKey: 'companyId', as: 'jobs' });
  Job.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

  // User <-> Job (Posted by)
  User.hasMany(Job, { foreignKey: 'postedByUserId', as: 'postedJobs' });
  Job.belongsTo(User, { foreignKey: 'postedByUserId', as: 'poster' });

  // Job <-> Application (1 to many)
  Job.hasMany(Application, { foreignKey: 'jobId', as: 'applications' });
  Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

  // User <-> Application (1 to many)
  User.hasMany(Application, { foreignKey: 'userId', as: 'myApplications' });
  Application.belongsTo(User, { foreignKey: 'userId', as: 'applicant' });

  // User <-> Post (1 to many)
  User.hasMany(Post, { foreignKey: 'userId', as: 'posts' });
  Post.belongsTo(User, { foreignKey: 'userId', as: 'author' });

  // Job <-> Post (Optional linked job)
  Job.hasMany(Post, { foreignKey: 'linkedJobId', as: 'jobPosts' });
  Post.belongsTo(Job, { foreignKey: 'linkedJobId', as: 'linkedJob' });

  // Post <-> PostLike
  Post.hasMany(PostLike, { foreignKey: 'postId', as: 'likes' });
  PostLike.belongsTo(Post, { foreignKey: 'postId' });
  User.hasMany(PostLike, { foreignKey: 'userId', as: 'postLikes' });
  PostLike.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // Post <-> PostComment
  Post.hasMany(PostComment, { foreignKey: 'postId', as: 'comments' });
  PostComment.belongsTo(Post, { foreignKey: 'postId' });
  User.hasMany(PostComment, { foreignKey: 'userId', as: 'postComments' });
  PostComment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
};

// Run associations
associateAll();

module.exports = {
  User,
  Company,
  Job,
  Application,
  Post,
  PostLike,
  PostComment,
  ImportSource,
  initUserModel,
  initCompanyModel,
  initJobModel,
  initApplicationModel,
  initPostModel,
  initPostLikeModel,
  initPostCommentModel,
  initImportSourceModel,
  defaultImportSources,
  associateAll,
};

